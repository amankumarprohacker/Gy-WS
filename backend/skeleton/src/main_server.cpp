#include "main_server.h"
#include <fstream>
#include <iostream>
#include <chrono>
#include <ctime>
#include <sstream>
#include <random>
#include <algorithm>

namespace GyWS {

MainServer::MainServer(int port) 
    : running_(false), port_(port), security_(std::make_unique<SecurityModule>()),
      network_(std::make_unique<NetworkHandler>(port)) {
}

MainServer::~MainServer() {
    stop();
}

bool MainServer::initialize() {
    std::cout << "Initializing Gy WS C++ Backend Skeleton..." << std::endl;
    
    // Initialize security module
    if (!security_->initialize("keys/master.key")) {
        std::cerr << "Failed to initialize security module" << std::endl;
        return false;
    }
    
    // Initialize network handler
    if (!network_->initialize()) {
        std::cerr << "Failed to initialize network handler" << std::endl;
        return false;
    }
    
    std::cout << "C++ Backend initialized successfully" << std::endl;
    return true;
}

bool MainServer::start() {
    if (running_) return true;
    
    if (!initialize()) {
        return false;
    }
    
    running_ = true;
    server_thread_ = std::thread(&MainServer::run, this);
    
    std::cout << "C++ Backend Server started on port " << port_ << std::endl;
    return true;
}

void MainServer::stop() {
    running_ = false;
    if (server_thread_.joinable()) {
        server_thread_.join();
    }
    network_->stop();
}

void MainServer::run() {
    network_->start([this](const std::string& request, const std::string& client_ip) {
        std::string method, path, body;
        parse_request(request, method, path, body);
        
        // Validate request
        if (!security_->validate_request(request)) {
            return "{\"error\": \"Invalid request\"}";
        }
        
        // Check rate limit
        if (!security_->check_rate_limit(client_ip)) {
            return "{\"error\": \"Rate limit exceeded\"}";
        }
        
        // Process request
        std::string response = process_request(request);
        return response;
    });
    
    server_loop();
}

void MainServer::server_loop() {
    while (running_) {
        Sleep(1000);
        // Health check and cleanup can be done here
    }
}

std::string MainServer::process_request(const std::string& request) {
    // Log the request
    log_request(request);
    
    // Return a health check response
    return R"({"status": "ok", "service": "GyWS C++ Backend", "version": "1.0.0"})";
}

bool MainServer::validate_request(const std::string& request) const {
    return security_->validate_request(request);
}

void MainServer::log_request(const std::string& request) {
    auto now = std::chrono::system_clock::now();
    auto time_t = std::chrono::system_clock::to_time_t(now);
    
    std::stringstream ss;
    ss << std::put_time(std::localtime(&time_t), "%Y-%m-%d %H:%M:%S");
    
    std::ofstream log("logs/cpp_backend.log", std::ios::app);
    if (log) {
        log << "[" << ss.str() << "] " << request.substr(0, 200) << std::endl;
        log.close();
    }
}

} // namespace GyWS

// Main entry point
int main(int argc, char* argv[]) {
    int port = 8080;
    
    for (int i = 1; i < argc; ++i) {
        std::string arg = argv[i];
        if (arg == "--port" && i + 1 < argc) {
            port = std::stoi(argv[++i]);
        }
    }
    
    GyWS::MainServer server(port);
    
    if (!server.start()) {
        std::cerr << "Failed to start server" << std::endl;
        return 1;
    }
    
    std::cout << "Press Enter to stop..." << std::endl;
    std::cin.get();
    
    server.stop();
    return 0;
}