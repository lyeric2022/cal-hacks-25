#!/bin/bash
cd /Users/lyyeric/calhacks/mujoco_menagerie
source venv/bin/activate
echo "🐕 Dog 3 - Starting on port 8002..."
mjpython dog_mpc_api.py --port 8002
