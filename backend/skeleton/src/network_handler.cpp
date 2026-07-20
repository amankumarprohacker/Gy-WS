#include "network_handler.h"
#include <sstream>
#include <algorithm>
#include <random>
#include <chrono>

namespace GyWS {

NetworkHandler::NetworkHandler(int port) : port_(port), server_socket_(INVALID_SOCKET), running_(false) {
}

NetworkHandler::~NetworkHandler() {
    stop();
}

bool NetworkHandler::initialize() {
    WSADATA wsa_data;
    int result = WSAStartup(MAKEWORD(2, 2), &wsa_data);
    if (result != 0) {
        return false;
    }
    
    server_socket_ = socket(AF_INET, SOCK_STREAM, IPPROTO_TCP);
    if (server_socket_ == INVALID_SOCKET) {
        WSACleanup();
        return false;
    }
    
    sockaddr_in server_addr{};
    server_addr.sin_family = AF_INET;
    server_addr.sin_addr.s_addr = INADDR_ANY;
    server_addr.sin_port = htons(port_);
    
    int opt = 1;
    setsockopt(server_socket_, SOL_SOCKET, SO_REUSEADDR, reinterpret_cast<const char*>(&opt), sizeof(opt));
    
    result = bind(server_socket_, reinterpret_cast<sockaddr*>(&server_addr), sizeof(server_addr));
    if (result == SOCKET_ERROR) {
        closesocket(server_socket_);
        WSACleanup();
        return false;
    }
    
    result = listen(server_socket_, SOMAXCONN);
    if (result == SOCKET_ERROR) {
        closesocket(server_socket_);
        WSACleanup();
        return false;
    }
    
    return true;
}

void NetworkHandler::start(RequestHandler handler) {
    if (running_) return;
    running_ = true;
    
    std::thread accept_thread(&NetworkHandler::accept_connections, this);
    accept_thread.detach();
}

void NetworkHandler::stop() {
    running_ = false;
    if (server_socket_ != INVALID_SOCKET) {
        closesocket(server_socket_);
        server_socket_ = INVALID_SOCKET;
    }
    WSACleanup();
}

std::string NetworkHandler::get_client_ip(SOCKET client_socket) {
    sockaddr_in client_addr;
    int addr_len = sizeof(client_addr);
    getpeername(client_socket, reinterpret_cast<sockaddr*>(&client_addr), &addr_len);
    
    char ip_str[INET_ADDRSTRLEN];
    InetNtopA(AF_INET, &client_addr.sin_addr, ip_str, INET_ADDRSTRLEN);
    return std::string(ip_str);
}

std::string NetworkHandler::create_session(const std::string& client_ip) {
    std::lock_guard<std::mutex> lock(sessions_mutex_);
    
    std::random_device rd;
    std::mt19937 gen(rd());
    std::uniform_int_distribution<> dis(0, 15);
    
    std::stringstream ss;
    for (int i = 0; i < 32; ++i) {
        ss << std::hex << dis(gen);
    }
    std::string session_id = ss.str();
    
    sessions_[session_id] = client_ip;
    return session_id;
}

bool NetworkHandler::validate_session(const std::string& session_id) {
    std::lock_guard<std::mutex> lock(sessions_mutex_);
    return sessions_.find(session_id) != sessions_.end();
}

void NetworkHandler::destroy_session(const std::string& session_id) {
    std::lock_guard<std::mutex> lock(sessions_mutex_);
    sessions_.erase(session_id);
}

void NetworkHandler::accept_connections() {
    while (running_) {
        SOCKET client_socket = accept(server_socket_, nullptr, nullptr);
        if (client_socket == INVALID_SOCKET) {
            if (running_) {
                Sleep(100);
            }
            continue;
        }
        
        std::thread client_thread(&NetworkHandler::handle_client, this, client_socket, 
                                  [this](const std::string& req, const std::string& ip) {
                                      return std::string("Response placeholder");
                                  });
        client_thread.detach();
    }
}

void NetworkHandler::handle_client(SOCKET client_socket, RequestHandler handler) {
    char buffer[8192];
    std::string request_data;
    
    int bytes_received;
    while ((bytes_received = recv(client_socket, buffer, sizeof(buffer) - 1, 0)) > 0) {
        buffer[bytes_received] = '\0';
        request_data.append(buffer, bytes_received);
        
        if (request_data.find("\r\n\r\n") != std::string::npos) {
            break;
        }
    }
    
    if (request_data.empty()) {
        closesocket(client_socket);
        return;
    }
    
    std::string method, path, body;
    std::string response = parse_request(request_data, method, path, body);
    
    std::string client_ip = get_client_ip(client_socket);
    std::string processed_response = handler(response, client_ip);
    
    std::string http_response = build_response(200, processed_response);
    send_all(client_socket, http_response.c_str(), http_response.size());
    
    closesocket(client_socket);
}

std::string NetworkHandler::parse_request(const std::string& raw_request, std::string& method,
                                          std::string& path, std::string& body) {
    std::string full_request = raw_request;
    size_t body_start = raw_request.find("\r\n\r\n");
    
    if (body_start != std::string::npos) {
        body = raw_request.substr(body_start + 4);
        full_request = raw_request.substr(0, body_start);
    }
    
    std::stringstream ss(full_request);
    std::string line;
    
    if (std::getline(ss, line)) {
        std::stringstream line_ss(line);
        line_ss >> method >> path;
    }
    
    return full_request;
}

std::string NetworkHandler::build_response(int status_code, const std::string& content,
                                            const std::string& content_type) {
    std::stringstream response;
    response << "HTTP/1.1 " << status_code << "\r\n";
    response << "Content-Type: " << content_type << "\r\n";
    response << "Content-Length: " << content.size() << "\r\n";
    response << "Connection: close\r\n";
    response << "Access-Control-Allow-Origin: *\r\n";
    response << "\r\n";
    response << content;
    return response.str();
}

int NetworkHandler::send_all(SOCKET sock, const char* data, int length) {
    int total_sent = 0;
    while (total_sent < length) {
        int sent = send(sock, data + total_sent, length - total_sent, 0);
        if (sent == SOCKET_ERROR) {
            return SOCKET_ERROR;
        }
        total_sent += sent;
    }
    return total_sent;
}

int NetworkHandler::recv_all(SOCKET sock, char* buffer, int length) {
    int total_received = 0;
    while (total_received < length) {
        int received = recv(sock, buffer + total_received, length - total_received, 0);
        if (received == SOCKET_ERROR || received == 0) {
            break;
        }
        total_received += received;
    }
    return total_received;
}

} // namespace GyWS