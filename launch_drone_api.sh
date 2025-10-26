#!/bin/bash

# ============================================================
# Launch Drone MPC API Only
# ============================================================

DRONE_PORT=8001
BACKEND_DIR="/Users/lyyeric/calhacks/mujoco_menagerie"

echo "============================================================"
echo "🚁 Starting Drone MPC API"
echo "============================================================"

# Kill existing process if any
pid=$(lsof -t -i :$DRONE_PORT 2>/dev/null)
if [ -n "$pid" ]; then
    echo "Killing existing process on port $DRONE_PORT..."
    kill -9 "$pid"
    sleep 1
fi

# Navigate and activate venv
cd "$BACKEND_DIR"
source venv/bin/activate

# Launch API
echo "Starting Drone API on http://localhost:$DRONE_PORT"
mjpython drone_mpc_api.py

