#ifndef SECURITY_MODULE_H
#define SECURITY_MODULE_H

#include <string>
#include <vector>
#include <cstdint>
#include <openssl/evp.h>
#include <openssl/aes.h>
#include <openssl/rand.h>

namespace GyWS {

class SecurityModule {
private:
    static const int AES_KEY_SIZE = 256;
    static const int AES_IV_SIZE = 16;
    static const int MAX_REQUEST_SIZE = 10485760; // 10MB
    
    bool encryption_enabled_;
    uint8_t master_key_[AES_KEY_SIZE / 8];
    
public:
    SecurityModule();
    ~SecurityModule();
    bool initialize(const std::string& key_path);
    
    std::string encrypt(const std::string& plaintext);
    std::string decrypt(const std::string& ciphertext);
    
    bool validate_request(const std::string& request) const;
    std::string sanitize_input(const std::string& input) const;
    bool check_rate_limit(const std::string& client_ip) const;
    
    std::string generate_jwt(const std::string& user_id, const std::string& role);
    bool verify_jwt(const std::string& token, std::string& user_id, std::string& role);
    
    std::string hash_password(const std::string& password);
    bool verify_password(const std::string& password, const std::string& hash);
    
    std::string generate_csrf_token();
    bool verify_csrf_token(const std::string& token, const std::string& session_id);
    
    bool is_malicious_pattern(const std::string& input) const;
    std::vector<std::string> detect_sql_injection(const std::string& input) const;
    std::vector<std::string> detect_xss(const std::string& input) const;
    
private:
    bool aes_encrypt(const uint8_t* plaintext, int plaintext_len, 
                     uint8_t* ciphertext, int& ciphertext_len);
    bool aes_decrypt(const uint8_t* ciphertext, int ciphertext_len,
                     uint8_t* plaintext, int& plaintext_len);
    void generate_master_key();
};

} // namespace GyWS

#endif // SECURITY_MODULE_H