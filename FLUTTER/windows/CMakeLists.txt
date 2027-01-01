cmake_minimum_required(VERSION 3.14)
project(draco_calculator LANGUAGES CXX)

set(BINARY_NAME "draco_calculator")
cmake_policy(SET CMP0063 NEW)

set(CMAKE_INSTALL_RPATH "$ORIGIN/lib")

if(EXISTS "${CMAKE_CURRENT_SOURCE_DIR}/flutter/CMakeLists.txt")
  set(FLUTTER_MANAGED_DIR "${CMAKE_CURRENT_SOURCE_DIR}/flutter")
  add_subdirectory("${FLUTTER_MANAGED_DIR}")
endif()

if(EXISTS "${CMAKE_CURRENT_SOURCE_DIR}/runner/CMakeLists.txt")
  add_subdirectory("runner")
endif()
