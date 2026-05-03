#!/bin/bash

echo "========================================"
echo "   Pizzeria Frontend Startup Script"
echo "========================================"
echo ""

# Check if Python is installed
if command -v python3 &> /dev/null; then
    echo "Starting frontend with Python..."
    echo "Frontend will be available at: http://localhost:5500"
    echo "Press Ctrl+C to stop the server"
    echo ""
    python3 -m http.server 5500
    exit 0
fi

# Check if Node.js is installed
if command -v node &> /dev/null; then
    echo "Starting frontend with Node.js..."
    echo "Frontend will be available at: http://localhost:5500"
    echo "Press Ctrl+C to stop the server"
    echo ""
    npx http-server -p 5500
    exit 0
fi

# Neither Python nor Node.js found
echo "ERROR: Neither Python nor Node.js is installed"
echo ""
echo "Please install one of the following:"
echo "1. Python: https://www.python.org/downloads/"
echo "2. Node.js: https://nodejs.org/"
echo ""
echo "OR use VS Code with Live Server extension"
echo ""
exit 1
