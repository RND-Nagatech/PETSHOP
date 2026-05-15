#!/bin/bash

# Watch Mode Script
# Continuously watches for file changes and regenerates code

echo "👀 Starting code generation in watch mode..."
echo "   Press Ctrl+C to stop"
echo ""

flutter pub run build_runner watch --delete-conflicting-outputs
