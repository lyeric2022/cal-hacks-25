#!/bin/bash
cd /Users/lyyeric/calhacks/mujoco_menagerie
source venv/bin/activate
echo "🐕 Dog 2 - Starting on port 8001..."
mjpython dog_mpc_api.py --port 8001
