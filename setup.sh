#!/bin/bash

# YouTube Companion Dashboard - Setup Script
# This script automates the initial setup of the project

echo "🚀 YouTube Companion Dashboard - Setup Script"
echo "=============================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 16+ first."
    exit 1
fi

echo "✅ Node.js version: $(node -v)"
echo "✅ npm version: $(npm -v)"

# Create .env files if they don't exist
echo ""
echo "📝 Setting up environment files..."

if [ ! -f "backend/.env" ]; then
    echo "Creating backend/.env from .env.example"
    cp backend/.env.example backend/.env
    echo "⚠️  Please update backend/.env with your credentials"
else
    echo "✅ backend/.env already exists"
fi

if [ ! -f "frontend/.env" ]; then
    echo "Creating frontend/.env"
    cat > frontend/.env << EOF
REACT_APP_API_URL=http://localhost:5000/api
EOF
    echo "✅ frontend/.env created"
else
    echo "✅ frontend/.env already exists"
fi

# Install dependencies
echo ""
echo "📦 Installing dependencies..."

echo "Installing backend dependencies..."
cd backend
npm install
if [ $? -ne 0 ]; then
    echo "❌ Backend installation failed"
    exit 1
fi
cd ..

echo "Installing frontend dependencies..."
cd frontend
npm install
if [ $? -ne 0 ]; then
    echo "❌ Frontend installation failed"
    exit 1
fi
cd ..

echo ""
echo "✅ All dependencies installed successfully!"

echo ""
echo "🎉 Setup complete!"
echo ""
echo "Next steps:"
echo "1. Update your environment variables:"
echo "   - backend/.env (MongoDB URI, YouTube API keys)"
echo "   - frontend/.env (API URL if different from localhost)"
echo ""
echo "2. Start the development servers:"
echo "   Terminal 1: cd backend && npm run dev"
echo "   Terminal 2: cd frontend && npm run dev"
echo ""
echo "3. Open your browser to http://localhost:3000"
echo ""
echo "For more information, see README.md"
