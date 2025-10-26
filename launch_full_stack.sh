#!/bin/bash

# ============================================================
# Full Stack Robot Controller Launcher
# Starts: Backend APIs + Next.js Frontend
# ============================================================

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${CYAN}"
echo "============================================================"
echo "🚀 FULL STACK ROBOT CONTROLLER LAUNCHER"
echo "============================================================"
echo -e "${NC}"

# Define ports
DOG_PORT=8000
DRONE_PORT=8001
FRONTEND_PORT=3000

# Directories
BACKEND_DIR="/Users/lyyeric/calhacks/mujoco_menagerie"
FRONTEND_DIR="/Users/lyyeric/calhacks/robot-controller"

# Function to kill process on a given port
kill_port() {
    local port=$1
    local pid=$(lsof -t -i :$port 2>/dev/null)
    if [ -n "$pid" ]; then
        echo -e "${YELLOW}  Killing process on port $port (PID: $pid)...${NC}"
        kill -9 "$pid" > /dev/null 2>&1
        sleep 1
    fi
}

# Clean up any existing processes
echo -e "${BLUE}🧹 Cleaning up existing processes...${NC}"
kill_port $DOG_PORT
kill_port $DRONE_PORT
kill_port $FRONTEND_PORT
echo -e "${GREEN}✓ Ports cleared${NC}\n"

# Start Dog API
echo -e "${BLUE}🐕 Starting Dog MPC API...${NC}"
osascript -e 'tell application "Terminal" to do script "cd \"'$BACKEND_DIR'\" && source venv/bin/activate && mjpython dog_mpc_api.py"' &
sleep 3

# Check if Dog API started
if curl -s http://localhost:$DOG_PORT/status > /dev/null; then
    echo -e "${GREEN}✓ Dog API running on http://localhost:$DOG_PORT${NC}\n"
else
    echo -e "${RED}✗ Dog API failed to start${NC}\n"
fi

# Start Drone API
echo -e "${BLUE}🚁 Starting Drone MPC API...${NC}"
osascript -e 'tell application "Terminal" to do script "cd \"'$BACKEND_DIR'\" && source venv/bin/activate && mjpython drone_mpc_api.py"' &
sleep 3

# Check if Drone API started
if curl -s http://localhost:$DRONE_PORT/status > /dev/null; then
    echo -e "${GREEN}✓ Drone API running on http://localhost:$DRONE_PORT${NC}\n"
else
    echo -e "${RED}✗ Drone API failed to start${NC}\n"
fi

# Start Next.js Frontend
echo -e "${BLUE}🌐 Starting Next.js Frontend...${NC}"
osascript -e 'tell application "Terminal" to do script "cd \"'$FRONTEND_DIR'\" && npm run dev"' &
sleep 5

# Check if frontend started
if curl -s http://localhost:$FRONTEND_PORT > /dev/null; then
    echo -e "${GREEN}✓ Frontend running on http://localhost:$FRONTEND_PORT${NC}\n"
else
    echo -e "${YELLOW}⚠ Frontend may still be starting...${NC}\n"
fi

# Open browser
echo -e "${PURPLE}🌐 Opening web browser...${NC}"
sleep 2
open "http://localhost:$FRONTEND_PORT"

echo ""
echo -e "${CYAN}============================================================${NC}"
echo -e "${GREEN}✅ ALL SYSTEMS OPERATIONAL!${NC}"
echo -e "${CYAN}============================================================${NC}"
echo ""
echo -e "${BLUE}📊 Services:${NC}"
echo -e "  🐕 Dog API:      ${CYAN}http://localhost:$DOG_PORT${NC}"
echo -e "  🚁 Drone API:    ${CYAN}http://localhost:$DRONE_PORT${NC}"
echo -e "  🌐 Frontend:     ${CYAN}http://localhost:$FRONTEND_PORT${NC}"
echo ""
echo -e "${BLUE}📚 Documentation:${NC}"
echo -e "  Dog API:   ${CYAN}http://localhost:$DOG_PORT/docs${NC}"
echo -e "  Drone API: ${CYAN}http://localhost:$DRONE_PORT/docs${NC}"
echo ""
echo -e "${BLUE}🖥️  MuJoCo Viewers:${NC}"
echo -e "  Two terminal windows opened with 3D visualizations"
echo ""
echo -e "${BLUE}🛑 To Stop All Services:${NC}"
echo -e "  ${YELLOW}pkill -f 'dog_mpc_api|drone_mpc_api'${NC}"
echo -e "  ${YELLOW}lsof -ti:$FRONTEND_PORT | xargs kill -9${NC}"
echo -e "  Or close the individual terminal windows"
echo ""
echo -e "${CYAN}============================================================${NC}"
echo ""
echo -e "${GREEN}🎮 Ready to control your robots!${NC}"
echo -e "${PURPLE}   Navigate with the dog, fly with the drone, map WiFi signals!${NC}"
echo ""

