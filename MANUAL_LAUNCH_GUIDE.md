# Manual Launch Guide - 6 Terminal Setup 🚀

This guide explains how to launch all 6 services in separate terminals for full control and visibility.

## System Architecture

```
Terminal 1: 🐕 Dog 1 (Port 8000)  ← MuJoCo Viewer + API
Terminal 2: 🐕 Dog 2 (Port 8001)  ← MuJoCo Viewer + API  
Terminal 3: 🐕 Dog 3 (Port 8002)  ← MuJoCo Viewer + API
Terminal 4: 🚁 Drone (Port 8003)  ← MuJoCo Viewer + API
Terminal 5: ⚡ FastAPI            ← (Already running with MuJoCo)
Terminal 6: 🌐 Next.js Frontend   ← Port 3000
```

---

## Terminal 1: Dog 1 🐕

```bash
bash /Users/lyyeric/calhacks/launch_dog1.sh
```

**Expected Output:**
```
🐕 Dog 1 - Starting on port 8000...
=====================================
🚀 Starting MPC Dog API Server
=====================================

API will be available at:
  📍 http://localhost:8000
  📚 Docs: http://localhost:8000/docs
  🔄 Alternative docs: http://localhost:8000/redoc

[MuJoCo viewer window opens with dog model]
INFO:     Uvicorn running on http://0.0.0.0:8000
```

**What's Running:**
- Dog MPC simulation with viewer
- FastAPI server on port 8000
- Ready to receive `/goto` commands

---

## Terminal 2: Dog 2 🐕

```bash
bash /Users/lyyeric/calhacks/launch_dog2.sh
```

**Expected Output:**
```
🐕 Dog 2 - Starting on port 8001...
[MuJoCo viewer window opens with dog model]
INFO:     Uvicorn running on http://0.0.0.0:8001
```

**What's Running:**
- Dog MPC simulation with separate viewer window
- FastAPI server on port 8001
- Independent from Dog 1

---

## Terminal 3: Dog 3 🐕

```bash
bash /Users/lyyeric/calhacks/launch_dog3.sh
```

**Expected Output:**
```
🐕 Dog 3 - Starting on port 8002...
[MuJoCo viewer window opens with dog model]
INFO:     Uvicorn running on http://0.0.0.0:8002
```

**What's Running:**
- Dog MPC simulation with separate viewer window
- FastAPI server on port 8002
- Independent from Dogs 1 & 2

---

## Terminal 4: Drone 🚁

```bash
bash /Users/lyyeric/calhacks/launch_drone.sh
```

**Expected Output:**
```
🚁 Drone - Starting on port 8003...
=====================================
🚀 Starting Drone Altitude Control API Server
=====================================

API will be available at:
  📍 http://localhost:8003
  📚 Docs: http://localhost:8003/docs

[MuJoCo viewer window opens with drone model]
INFO:     Uvicorn running on http://0.0.0.0:8003
```

**What's Running:**
- Drone MPC simulation with viewer
- FastAPI server on port 8003
- Altitude control enabled

---

## Terminal 5: Next.js Frontend 🌐

```bash
bash /Users/lyyeric/calhacks/launch_nextjs.sh
```

**Expected Output:**
```
🌐 Next.js Frontend - Starting on port 3000...
> robot-controller@0.1.0 dev
> next dev

  ▲ Next.js 14.x.x
  - Local:        http://localhost:3000
  - Environments: .env.local

✓ Ready in 1.23s
```

**Then open browser:**
```
http://localhost:3000
```

---

## Quick API Testing

Once all services are running, you can test the APIs:

### Dog 1 (Port 8000)
```bash
# Get status
curl http://localhost:8000/status

# Send to coordinates
curl -X POST http://localhost:8000/goto \
  -H 'Content-Type: application/json' \
  -d '{"x": 2.0, "y": 1.0}'

# Stop
curl -X POST http://localhost:8000/stop
```

### Dog 2 (Port 8001)
```bash
curl http://localhost:8001/status
curl -X POST http://localhost:8001/goto \
  -H 'Content-Type: application/json' \
  -d '{"x": -1.5, "y": 2.5}'
```

### Dog 3 (Port 8002)
```bash
curl http://localhost:8002/status
curl -X POST http://localhost:8002/goto \
  -H 'Content-Type: application/json' \
  -d '{"x": 1.0, "y": -2.0}'
```

### Drone (Port 8003)
```bash
# Get status
curl http://localhost:8003/status

# Set altitude to 1.5m
curl -X POST http://localhost:8003/goto \
  -H 'Content-Type: application/json' \
  -d '{"x": 0, "y": 0, "z": 1.5}'

# Land
curl -X POST http://localhost:8003/goto \
  -H 'Content-Type: application/json' \
  -d '{"x": 0, "y": 0, "z": 0}'
```

---

## Browser Interface

Once Next.js is running, visit:

**http://localhost:3000**

Features:
- 🐕 Control all 3 dogs
- 🚁 Control drone altitude
- 📊 Real-time status updates
- 🗺️ Interactive 2D maps for each dog
- 📡 WiFi coverage visualization
- 📈 Drone altitude history graph

---

## Monitoring & Debugging

### Check if ports are in use
```bash
lsof -i :8000
lsof -i :8001
lsof -i :8002
lsof -i :8003
lsof -i :3000
```

### Kill a process on a specific port
```bash
kill -9 $(lsof -t -i :8000)
kill -9 $(lsof -t -i :8001)
kill -9 $(lsof -t -i :8002)
kill -9 $(lsof -t -i :8003)
kill -9 $(lsof -t -i :3000)
```

### Kill all robot processes at once
```bash
pkill -f "dog_mpc_api"
pkill -f "drone_mpc_api"
```

---

## Keyboard Shortcuts in MuJoCo Viewer

- `H` - Help menu
- `Tab` - Toggle left panel
- `Shift+Tab` - Toggle right panel
- `R` - Reset simulation
- `Space` - Play/pause
- `↑/↓` - Speed up/slow down
- `1-9` - Save/load state

---

## Tips

1. **Start order**: Start the APIs (Terminals 1-4) before the frontend (Terminal 5)
2. **Watch the logs**: Keep an eye on the terminal output for errors
3. **Frontend dashboard**: The Next.js interface will show which robots are online
4. **Independent control**: Each dog runs independently - you can control them separately
5. **Drone altitude**: Drone is limited to 0-3m altitude for safety

---

## Troubleshooting

### "Port already in use" error
Kill existing process:
```bash
kill -9 $(lsof -t -i :PORT_NUMBER)
```

### MuJoCo viewer won't open
This is normal on headless systems. The API will still work fine.

### Next.js won't connect to APIs
- Make sure all 4 API servers are running first
- Check that you're on `http://localhost:3000` (not an IP address)
- Check browser console for CORS errors

### Dogs not moving
- Check the API status endpoint first: `curl http://localhost:8000/status`
- Make sure the simulation is running (check MuJoCo viewer window)
- Try resetting the simulation with `R` in the viewer

---

## Performance Notes

- **3 Dog simulations**: ~60% CPU
- **1 Drone simulation**: ~30% CPU  
- **Next.js frontend**: ~10% CPU
- **Total**: ~100% CPU on a modern machine

If your system is slower, consider:
- Reducing simulation timestep in XML configs
- Running without MuJoCo viewers
- Using headless rendering

---

**Last Updated:** 2024
**Status:** ✅ Ready to launch!
