#!/bin/bash

# ============================================================
# Launch Next.js Frontend Only
# ============================================================

FRONTEND_PORT=3000
FRONTEND_DIR="/Users/lyyeric/calhacks/robot-controller"

echo "============================================================"
echo "🌐 Starting Next.js Frontend"
echo "============================================================"

# Kill all Next.js processes
echo "Cleaning up any existing Next.js processes..."
pkill -f "next dev" 2>/dev/null
pkill -f "next-server" 2>/dev/null

# Kill any process on port 3000 or 3001
for port in 3000 3001; do
    pid=$(lsof -t -i :$port 2>/dev/null)
    if [ -n "$pid" ]; then
        echo "Killing process on port $port..."
        kill -9 $pid 2>/dev/null
    fi
done

sleep 2

# Navigate to frontend
cd "$FRONTEND_DIR"

# Remove lock file if it exists
if [ -f ".next/dev/lock" ]; then
    echo "Removing stale lock file..."
    rm -f .next/dev/lock
fi

# Launch frontend
echo "Starting Next.js on http://localhost:$FRONTEND_PORT"
echo ""
npm run dev

