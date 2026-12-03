#!/bin/bash

# SmartRec Frontend - Quick Setup Script

echo "🎯 SmartRec Frontend - Installation"
echo "=================================="
echo ""

# Check if node is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

echo "✅ Node.js version: $(node --version)"
echo "✅ npm version: $(npm --version)"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ npm install failed"
    exit 1
fi

echo "✅ Dependencies installed successfully"
echo ""

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "🔧 Creating .env file..."
    cat > .env << EOF
# API Configuration
VITE_API_BASE_URL=http://localhost:8080/api
VITE_API_TIMEOUT=10000

# App Configuration
VITE_APP_NAME=SmartRec
VITE_APP_VERSION=1.0.0
EOF
    echo "✅ .env file created"
else
    echo "✅ .env file already exists"
fi

echo ""
echo "=================================="
echo "✨ Setup complete!"
echo ""
echo "📚 Documentation:"
echo "   - SETUP.md       → Installation & configuration"
echo "   - ARCHITECTURE.md → Project architecture"
echo "   - EXAMPLES.md    → Code examples"
echo "   - CHECKLIST.md   → What's left to do"
echo ""
echo "🚀 Next steps:"
echo "   1. Start dev server: npm run dev"
echo "   2. Make sure backend is running on http://localhost:8080"
echo "   3. Open http://localhost:3000 in your browser"
echo ""
echo "📝 Available scripts:"
echo "   npm run dev       - Start development server"
echo "   npm run build     - Build for production"
echo "   npm run preview   - Preview production build"
echo "   npm run lint      - Run ESLint"
echo "   npm run lint:fix  - Fix linting errors"
echo "   npm run format    - Format code with Prettier"
echo ""
echo "=================================="
