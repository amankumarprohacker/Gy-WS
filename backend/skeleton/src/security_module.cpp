#include "security_module.h"
#include <random>
#include <algorithm>
#include <cstring>
#include <chrono>
#include <unordered_map>
#include <mutex>
#include <sstream>
#include <iomanip>
#include <openssl/evp.h>
#include <openssl/aes.h>
#include <openssl/rand.h>
#include <openssl/sha.h>
#include <openssl/hmac.h>

namespace GyWS {

SecurityModule::SecurityModule() : encryption_enabled_(false) {
    std::memset(master_key_, 0, AES_KEY_SIZE / 8);
}

SecurityModule::~SecurityModule() {
    std::memset(master_key_, 0, AES_KEY_SIZE / 8);
}

bool SecurityModule::initialize(const std::string& key_path) {
    // Generate or load master key
    std::ifstream key_file(key_path, std::ios::binary);
    if (key_file) {
        key_file.read(reinterpret_cast<char*>(master_key_), AES_KEY_SIZE / 8);
        key_file.close();
    } else {
        generate_master_key();
        std::ofstream out(key_path, std::ios::binary);
        out.write(reinterpret_cast<const char*>(master_key_), AES_KEY_SIZE / 8);
        out.close();
    }
    
    encryption_enabled_ = true;
    return true;
}

void SecurityModule::generate_master_key() {
    if (RAND_bytes(master_key_, AES_KEY_SIZE / 8) != 1) {
        std::random_device rd;
        std::mt19937 gen(rd());
        std::uniform_int_distribution<> dis(0, 255);
        for (int i = 0; i < AES_KEY_SIZE / 8; ++i) {
            master_key_[i] = static_cast<uint8_t>(dis(gen));
        }
    }
}

std::string SecurityModule::encrypt(const std::string& plaintext) {
    if (!encryption_enabled_) return plaintext;
    
    uint8_t iv[AES_IV_SIZE];
    RAND_bytes(iv, AES_IV_SIZE);
    
    EVP_CIPHER_CTX* ctx = EVP_CIPHER_CTX_new();
    EVP_EncryptInit_ex(ctx, EVP_aes_256_cbc(), NULL, master_key_, iv);
    
    uint8_t* ciphertext = new uint8_t[plaintext.size() + AES_BLOCK_SIZE];
    int len, ciphertext_len;
    
    EVP_EncryptInit_ex(ctx, EVP_aes_256_cbc(), NULL, master_key_, iv);
    EVP_EncryptUpdate(ctx, ciphertext, &len, 
                      reinterpret_cast<const uint8_t*>(plaintext.c_str()), 
                      plaintext.size());
    ciphertext_len = len;
    EVP_EncryptFinal_ex(ctx, ciphertext + len, &len);
    ciphertext_len += len;
    
    EVP_CIPHER_CTX_free(ctx);
    
    std::string result(reinterpret_cast<char*>(iv), AES_IV_SIZE);
    result.append(reinterpret_cast<char*>(ciphertext), ciphertext_len);
    delete[] ciphertext;
    
    return result;
}

std::string SecurityModule::decrypt(const std::string& ciphertext) {
    if (!encryption_enabled_ || ciphertext.size() < AES_IV_SIZE) return ciphertext;
    
    uint8_t iv[AES_IV_SIZE];
    std::memcpy(iv, ciphertext.data(), AES_IV_SIZE);
    
    EVP_CIPHER_CTX* ctx = EVP_CIPHER_CTX_new();
    EVP_DecryptInit_ex(ctx, EVP_aes_256_cbc(), NULL, master_key_, iv);
    
    uint8_t* plaintext = new uint8_t[ciphertext.size()];
    int len, plaintext_len;
    
    EVP_DecryptUpdate(ctx, plaintext, &len,
                      reinterpret_cast<const uint8_t*>(ciphertext.data() + AES_IV_SIZE),
                      ciphertext.size() - AES_IV_SIZE);
    plaintext_len = len;
    EVP_DecryptFinal_ex(ctx, plaintext + len, &len);
    plaintext_len += len;
    
    EVP_CIPHER_CTX_free(ctx);
    
    std::string result(reinterpret_cast<char*>(plaintext), plaintext_len);
    delete[] plaintext;
    
    return result;
}

bool SecurityModule::validate_request(const std::string& request) const {
    if (request.empty() || request.size() > MAX_REQUEST_SIZE) return false;
    
    // Check for null bytes
    if (request.find('\0') != std::string::npos) return false;
    
    // Check for malicious patterns
    return !is_malicious_pattern(request);
}

std::string SecurityModule::sanitize_input(const std::string& input) const {
    std::string result = input;
    
    // Remove null bytes
    result.erase(std::remove(result.begin(), result.end(), '\0'), result.end());
    
    // Escape special characters
    std::string escaped;
    escaped.reserve(result.size() * 2);
    
    for (char c : result) {
        switch (c) {
            case '<': escaped += "<"; break;
            case '>': escaped += ">"; break;
            case '&': escaped += "&"; break;
            case '"': escaped += """; break;
            case '\'': escaped += "&#x27;"; break;
            case '/': escaped += "&#x2F;"; break;
            default: escaped += c;
        }
    }
    
    return escaped;
}

std::string SecurityModule::hash_password(const std::string& password) {
    unsigned char hash[SHA256_DIGEST_LENGTH];
    SHA256(reinterpret_cast<const unsigned char*>(password.c_str()), 
           password.size(), hash);
    
    std::stringstream ss;
    for (int i = 0; i < SHA256_DIGEST_LENGTH; ++i) {
        ss << std::hex << std::setw(2) << std::setfill('0') << static_cast<int>(hash[i]);
    }
    return ss.str();
}

bool SecurityModule::verify_password(const std::string& password, const std::string& hash) {
    return hash_password(password) == hash;
}

std::string SecurityModule::generate_jwt(const std::string& user_id, const std::string& role) {
    // Simplified JWT generation
    std::string header = "{\"alg\":\"HS256\",\"typ\":\"JWT\"}";
    std::string payload = "{\"sub\":\"" + user_id + "\",\"role\":\"" + role + "\",\"iat\":" + 
                         std::to_string(std::time(nullptr)) + "}";
    
    std::string encoded_header = base64_encode(header);
    std::string encoded_payload = base64_encode(payload);
    
    std::string signing_input = encoded_header + "." + encoded_payload;
    std::string signature = hmac_sha256(reinterpret_cast<const unsigned char*>(master_key_), 
                                       AES_KEY_SIZE / 8,
                                       signing_input);
    
    return signing_input + "." + base64_encode(signature);
}

bool SecurityModule::verify_jwt(const std::string& token, std::string& user_id, std::string& role) {
    // Simplified JWT verification
    size_t first_dot = token.find('.');
    size_t second_dot = token.find('.', first_dot + 1);
    
    if (first_dot == std::string::npos || second_dot == std::string::npos) {
        return false;
    }
    
    // Verify signature (simplified)
    std::string header = token.substr(0, first_dot);
    std::string payload = token.substr(first_dot + 1, second_dot - first_dot - 1);
    std::string signature = token.substr(second_dot + 1);
    
    std::string signing_input = header + "." + payload;
    std::string expected_sig = hmac_sha256(reinterpret_cast<const unsigned char*>(master_key_),
                                          AES_KEY_SIZE / 8,
                                          signing_input);
    
    if (signature != expected_sig) return false;
    
    // Decode payload (simplified)
    std::string decoded_payload = base64_decode(payload);
    // Parse JSON and extract user_id and role... (simplified)
    
    return true;
}

std::string SecurityModule::generate_csrf_token() {
    unsigned char bytes[32];
    RAND_bytes(bytes, 32);
    
    std::stringstream ss;
    for (int i = 0; i < 32; ++i) {
        ss << std::hex << std::setw(2) << std::setfill('0') << static_cast<int>(bytes[i]);
    }
    return ss.str();
}

bool SecurityModule::verify_csrf_token(const std::string& token, const std::string& session_id) {
    // Simplified CSRF verification
    if (token.empty() || session_id.empty()) return false;
    if (token.size() != 64) return false;
    // In production, verify against stored session tokens
    return true;
}

bool SecurityModule::is_malicious_pattern(const std::string& input) const {
    std::string lower_input = input;
    std::transform(lower_input.begin(), lower_input.end(), lower_input.begin(), ::tolower);
    
    // SQL injection patterns
    std::vector<std::string> sql_patterns = {
        "select", "union", "drop", "delete", "insert", "update", "alter",
        "--", ";--", "/*", "*/", "@@", "char(", "nchar(", "varchar(",
        "exec(", "execute", "waitfor", "delay", "benchmark("
    };
    
    for (const auto& pattern : sql_patterns) {
        if (lower_input.find(pattern) != std::string::npos) {
            return true;
        }
    }
    
    // XSS patterns
    std::vector<std::string> xss_patterns = {
        "<script", "</script>", "javascript:", "vbscript:", "onload=", 
        "onerror=", "onclick=", "onmouseover=", "iframe", "object", "embed"
    };
    
    for (const auto& pattern : xss_patterns) {
        if (lower_input.find(pattern) != std::string::npos) {
            return true;
        }
    }
    
    // Command injection patterns
    std::vector<std::string> cmd_patterns = {
        "system(", "exec(", "shell_exec(", "passthru(", "popen(",
        "`", "$(", "&&", "||", "|", "/bin/", "cmd.exe", "powershell"
    };
    
    for (const auto& pattern : cmd_patterns) {
        if (lower_input.find(pattern) != std::string::npos) {
            return true;
        }
    }
    
    return false;
}

std::vector<std::string> SecurityModule::detect_sql_injection(const std::string& input) const {
    std::vector<std::string> found;
    std::string lower = input;
    std::transform(lower.begin(), lower.end(), lower.begin(), ::tolower);
    
    std::vector<std::string> patterns = {"select", "union", "drop", "delete", "insert"};
    for (const auto& p : patterns) {
        if (lower.find(p) != std::string::npos) {
            found.push_back(p);
        }
    }
    return found;
}

std::vector<std::string> SecurityModule::detect_xss(const std::string& input) const {
    std::vector<std::string> found;
    std::string lower = input;
    std::transform(lower.begin(), lower.end(), lower.begin(), ::tolower);
    
    std::vector<std::string> patterns = {"<script", "javascript:", "onerror=", "onclick="};
    for (const auto& p : patterns) {
        if (lower.find(p) != std::string::npos) {
            found.push_back(p);
        }
    }
    return found;
}

std::string SecurityModule::base64_encode(const std::string& input) {
    static const char* chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    std::string result;
    int val = 0, val_bits = -6;
    
    for (unsigned char c : input) {
        val = (val << 8) + c;
        val_bits += 8;
        while (val_bits >= 0) {
            result.push_back(chars[(val >> val_bits) & 0x3F]);
            val_bits -= 6;
        }
    }
    
    if (val_bits > -6) {
        result.push_back(chars[((val << 8) >> (val_bits + 8)) & 0x3F]);
    }
    
    while (result.size() % 4) {
        result.push_back('=');
    }
    return result;
}

std::string SecurityModule::base64_decode(const std::string& input) {
    static const int tb[] = {
        -1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-2,-1,-1,-2,-1,-1,
        -1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,
        -1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,62,-1,-1,-1,63,
        52,53,54,55,56,57,58,59,60,61,-1,-1,-1,-1,-1,-1,
        -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9,10,11,12,13,14,
        15,16,17,18,19,20,21,22,23,24,25,-1,-1,-1,-1,-1,
        -1,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,
        41,42,43,44,45,46,47,48,49,50,51,-1,-1,-1,-1,-1
    };
    
    std::string result;
    int val = 0, val_bits = -8;
    
    for (unsigned char c : input) {
        if (c > 127) break;
        int d = tb[c - 43];
        if (d < 0) continue;
        val = (val << 6) + d;
        val_bits += 6;
        if (val_bits >= 0) {
            result.push_back(char((val >> val_bits) & 0xFF));
            val_bits -= 8;
        }
    }
    return result;
}

std::string SecurityModule::hmac_sha256(const unsigned char* key, size_t key_len, 
                                        const std::string& msg) {
    unsigned char result[EVP_MAX_MD_SIZE];
    unsigned int result_len;
    
    HMAC(EVP_sha256(), key, key_len,
         reinterpret_cast<const unsigned char*>(msg.c_str()), msg.size(),
         result, &result_len);
    
    std::stringstream ss;
    for (unsigned int i = 0; i < result_len; ++i) {
        ss << std::hex << std::setw(2) << std::setfill('0') << static_cast<int>(result[i]);
    }
    return ss.str();
}

bool SecurityModule::check_rate_limit(const std::string& client_ip) const {
    static std::unordered_map<std::string, int> request_count;
    static std::mutex mutex;
    static auto last_reset = std::chrono::system_clock::now();
    
    std::lock_guard<std::mutex> lock(mutex);
    
    auto now = std::chrono::system_clock::now();
    auto elapsed = std::chrono::duration_cast<std::chrono::minutes>(now - last_reset);
    
    if (elapsed.count() >= 1) {
        request_count.clear();
        last_reset = now;
    }
    
    int count = ++request_count[client_ip];
    return count <= 100; // Max 100 requests per minute
}

} // namespace GyWS