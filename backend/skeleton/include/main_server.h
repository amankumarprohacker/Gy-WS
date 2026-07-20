#ifndef MAIN_SERVER_H
#define MAIN_SERVER_H

#include <string>
#include <thread>
#include <atomic>
#include <memory>
#include "security_module.h"
#include "network_handler.h"

namespace GyWS {

class MainServer {
private:
    std::atomic<bool> running_;
    int port_;
    std::unique_ptr<SecurityModule> security_;
    std::unique_ptr<NetworkHandler> network_;
    std::thread server_thread_;
    
public:
    MainServer(int port = 8080);
    ~MainServer();
    
    bool initialize();
    bool start();
    void stop();
    void run();
    bool is_running() const;
    
private:
    void server_loop();
    bool validate_request(const std::string& request) const;
    std::string process_request(const std::string& request);
};

} // namespace GyWS

#endif // MAIN_SERVER_H