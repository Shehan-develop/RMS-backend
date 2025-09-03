#!/bin/bash

echo "Starting Auth Service..."
echo

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo "ERROR: .env file not found!"
    echo "Please create a .env file with your configuration."
    echo "See EXECUTABLE_BUILD_README.md for details."
    exit 1
fi

# Check if executable exists
if [ ! -f "dist/auth-service-linux" ] && [ ! -f "dist/auth-service-macos" ]; then
    echo "ERROR: Executable not found!"
    echo "Please run 'npm run build:exe' first."
    exit 1
fi

# Determine which executable to use
if [[ "$OSTYPE" == "linux-gnu"* ]]; then
    EXECUTABLE="dist/auth-service-linux"
elif [[ "$OSTYPE" == "darwin"* ]]; then
    EXECUTABLE="dist/auth-service-macos"
else
    echo "ERROR: Unsupported operating system: $OSTYPE"
    exit 1
fi

# Make executable file executable
chmod +x "$EXECUTABLE"

echo "Starting the service..."
echo "Press Ctrl+C to stop the service"
echo

# Run the executable
"$EXECUTABLE"
