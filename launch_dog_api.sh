#!/bin/bash

# ============================================================
# Launch Dog MPC API Only
# ============================================================

DOG_PORT=8000
BACKEND_DIR="/Users/lyyeric/calhacks/mujoco_menagerie"

echo "============================================================"
echo "🐕 Starting Dog MPC API"
echo "============================================================"

# Kill existing process if any
pid=$(lsof -t -i :$DOG_PORT 2>/dev/null)
if [ -n "$pid" ]; then
    echo "Killing existing process on port $DOG_PORT..."
    kill -9 "$pid"
    sleep 1
fi

# Navigate and activate venv
cd "$BACKEND_DIR"
source venv/bin/activate

# Launch API
echo "Starting Dog API on http://localhost:$DOG_PORT"
mjpython dog_mpc_api.py

