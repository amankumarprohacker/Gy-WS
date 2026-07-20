cmake_minimum_required(VERSION 3.20)
project(GyWS_Backend VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_FLAGS_RELEASE "-O3 -DNDEBUG")

# Include directories
include_directories(${CMAKE_SOURCE_DIR}/include)

# Source files
set(SOURCES
    src/main_server.cpp
    src/api_handler.cpp
    src/security_module.cpp
    src/excel_reader.cpp
    src/memory_manager.cpp
    src/network_handler.cpp
)

# Create executable
add_executable(GyWS_Backend ${SOURCES})

# Link libraries
if(WIN32)
    target_link_libraries(GyWS_Backend
        ws2_32
        crypt32
        winhttp
        ole32
        oleaut32
    )
endif()

# Install target
install(TARGETS GyWS_Backend DESTINATION bin)