#!/bin/bash
cd /Users/lyyeric/calhacks/mujoco_menagerie
source venv/bin/activate
echo "🚁 Drone - Starting on port 8003..."
mjpython drone_mpc_api.py --port 8003
