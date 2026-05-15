#!/bin/bash

# PawCare Flutter App Setup Script
# This script automates the initial setup process

set -e

echo "🐾 PawCare Flutter App Setup"
echo "=============================="
echo ""

# Check if Flutter is installed
if ! command -v flutter &> /dev/null; then
    echo "❌ Flutter is not installed. Please install Flutter first."
    echo "   Visit: https://flutter.dev/docs/get-started/install"
    exit 1
fi

echo "✅ Flutter found: $(flutter --version | head -n 1)"
echo ""

# Run flutter doctor
echo "📋 Running Flutter Doctor..."
flutter doctor
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
flutter pub get
echo ""

# Run code generation
echo "🔧 Generating code (Freezed, JSON Serializable)..."
flutter pub run build_runner build --delete-conflicting-outputs
echo ""

# Create asset directories if they don't exist
echo "📁 Creating asset directories..."
mkdir -p assets/images
mkdir -p assets/icons
mkdir -p assets/svg
mkdir -p assets/fonts
echo ""

# Check for required assets
echo "🎨 Checking for required assets..."
MISSING_ASSETS=false

if [ ! -f "assets/images/login_pet.png" ]; then
    echo "⚠️  Missing: assets/images/login_pet.png"
    MISSING_ASSETS=true
fi

if [ ! -f "assets/fonts/Poppins-Regular.ttf" ]; then
    echo "⚠️  Missing: Poppins fonts in assets/fonts/"
    MISSING_ASSETS=true
fi

if [ ! -f "assets/svg/google.svg" ]; then
    echo "⚠️  Missing: Social login SVG icons in assets/svg/"
    MISSING_ASSETS=true
fi

if [ "$MISSING_ASSETS" = true ]; then
    echo ""
    echo "⚠️  Some assets are missing. Please add them before running the app."
    echo "   See assets/README.md for details."
else
    echo "✅ All required assets found!"
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "📱 Next steps:"
echo "   1. Add missing assets (if any) to the assets/ directory"
echo "   2. Update backend URL in lib/core/constants/app_constants.dart"
echo "   3. Run: flutter run"
echo ""
echo "📚 For detailed instructions, see SETUP_GUIDE.md"
