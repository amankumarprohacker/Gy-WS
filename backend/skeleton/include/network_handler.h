#ifndef NETWORK_HANDLER_H
#define NETWORK_HANDLER_H

#include <string>
#include <map>
#include <functional>
#include <thread>
#include <atomic>
#include <mutex>
#include <condition_variable>
#include <winsock2.h>
#include <ws2tcpip.h>

namespace GyWS {

class NetworkHandler {
private:
    int port_;
    SOCKET server_socket_;
    std::atomic<bool> running_;
    std::map<std::string, std::string> sessions_;
    std::mutex sessions_mutex_;
    
public:
    using RequestHandler = std::function<std::string(const std::string&, const std::string&)>;
    
    NetworkHandler(int port);
    ~NetworkHandler();
    
    bool initialize();
    void start(RequestHandler handler);
    void stop();
    void run();
    
    std::string get_client_ip(SOCKET client_socket);
    std::string create_session(const std::string& client_ip);
    bool validate_session(const std::string& session_id);
    void destroy_session(const std::string& session_id);
    
private:
    void accept_connections();
    void handle_client(SOCKET client_socket, RequestHandler handler);
    std::string parse_request(const std::string& raw_request, std::string& method, 
                             std::string& path, std::string& body);
    std::string build_response(int status_code, const std::string& content, 
                              const std::string& content_type = "application/json");
    int send_all(SOCKET sock, const char* data, int length);
    int recv_all(SOCKET sock, char* buffer, int length);
};

} // namespace GyWS

#endif // NETWORK_HANDLER_H