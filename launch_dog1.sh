#!/bin/bash
cd /Users/lyyeric/calhacks/mujoco_menagerie
source venv/bin/activate
echo "🐕 Dog 1 - Starting on port 8000..."
mjpython dog_mpc_api.py
