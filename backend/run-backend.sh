#!/bin/bash

echo "========================================"
echo "   Pizzeria Backend Startup Script"
echo "========================================"
echo ""

# Check if Maven is installed
if ! command -v mvn &> /dev/null; then
    echo "ERROR: Maven is not installed"
    echo "Install with:"
    echo "  Mac: brew install maven"
    echo "  Linux: sudo apt install maven"
    exit 1
fi

# Check if Java is installed
if ! command -v java &> /dev/null; then
    echo "ERROR: Java is not installed"
    echo "Install Java 17+ from https://adoptium.net/"
    exit 1
fi

echo "Checking Java version..."
java -version
echo ""

echo "Starting Pizzeria Backend..."
echo "Backend will be available at: http://localhost:8080"
echo "Press Ctrl+C to stop the server"
echo ""

mvn spring-boot:run
