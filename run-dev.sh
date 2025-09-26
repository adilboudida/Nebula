#!/bin/bash

# Development Mode Runner for Nebula Forge
# This script helps you run React and Angular in development mode

echo "🚀 Nebula Forge Development Mode Setup"
echo "======================================"

# Function to check if a command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check prerequisites
echo "📋 Checking prerequisites..."

if ! command_exists node; then
    echo "❌ Node.js is not installed. Please install Node.js 22+ first."
    exit 1
fi

if ! command_exists npm; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "✅ Node.js and npm are available"

# Check if Docker is running
if ! docker info >/dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker first."
    exit 1
fi

echo "✅ Docker is running"

echo ""
echo "🎯 Choose your development mode:"
echo "1) Start backend services only (PostgreSQL + Backend API)"
echo "2) Run React app in development mode"
echo "3) Run Angular app in development mode"
echo "4) Run both React and Angular in development mode"
echo "5) Stop all development services"
echo ""

read -p "Enter your choice (1-5): " choice

case $choice in
    1)
        echo "🐳 Starting backend services..."
        docker-compose up -d postgres backend
        echo "✅ Backend services started!"
        echo "📡 Backend API: http://localhost:3001"
        echo "🗄️  PostgreSQL: localhost:5433"
        ;;
    2)
        echo "🐳 Starting backend services..."
        docker-compose up -d postgres backend
        
        echo "⏳ Waiting for backend to be ready..."
        sleep 5
        
        echo "⚛️  Starting React app in development mode..."
        cd frontend/react-editor
        npm install
        npm start
        ;;
    3)
        echo "🐳 Starting backend services..."
        docker-compose up -d postgres backend
        
        echo "⏳ Waiting for backend to be ready..."
        sleep 5
        
        echo "🅰️  Starting Angular app in development mode..."
        cd frontend/angular-viewer
        npm install
        npm start
        ;;
    4)
        echo "🐳 Starting backend services..."
        docker-compose up -d postgres backend
        
        echo "⏳ Waiting for backend to be ready..."
        sleep 5
        
        echo "⚛️  Starting React app in development mode..."
        cd frontend/react-editor
        npm install
        npm start &
        REACT_PID=$!
        
        echo "🅰️  Starting Angular app in development mode..."
        cd ../angular-viewer
        npm install
        npm start &
        ANGULAR_PID=$!
        
        echo "✅ Both apps are starting in development mode!"
        echo "⚛️  React Editor: http://localhost:3000"
        echo "🅰️  Angular Viewer: http://localhost:4200"
        echo "📡 Backend API: http://localhost:3001"
        echo ""
        echo "Press Ctrl+C to stop all services"
        
        # Wait for user to stop
        wait $REACT_PID $ANGULAR_PID
        ;;
    5)
        echo "🛑 Stopping all development services..."
        docker-compose down
        pkill -f "npm start"
        pkill -f "ng serve"
        echo "✅ All services stopped!"
        ;;
    *)
        echo "❌ Invalid choice. Please run the script again."
        exit 1
        ;;
esac
