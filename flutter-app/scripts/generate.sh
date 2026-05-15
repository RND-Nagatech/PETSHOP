#!/bin/bash

# Code Generation Script
# Runs build_runner to generate Freezed and JSON Serializable code

echo "🔧 Running code generation..."
echo ""

flutter pub run build_runner build --delete-conflicting-outputs

echo ""
echo "✅ Code generation complete!"
