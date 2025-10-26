# 🚀 Quick Start Guide

## Launch Each Component Separately

Open **3 separate terminal windows** and run:

### Terminal 1: Dog API 🐕
```bash
cd /Users/lyyeric/calhacks
./launch_dog_api.sh
```
- Launches MuJoCo viewer with dog simulation
- API runs on `http://localhost:8000`
- Docs: `http://localhost:8000/docs`

### Terminal 2: Drone API 🚁
```bash
cd /Users/lyyeric/calhacks
./launch_drone_api.sh
```
- Launches MuJoCo viewer with drone simulation
- API runs on `http://localhost:8001`
- Docs: `http://localhost:8001/docs`

### Terminal 3: Next.js Frontend 🌐
```bash
cd /Users/lyyeric/calhacks
./launch_frontend.sh
```
- Modern React dashboard with animations
- Runs on `http://localhost:3000`
- Auto-opens in browser

## 🎮 Usage

Once all three are running:

1. **Control the Dog**: Click on the interactive map or use presets to navigate
2. **Control the Drone**: Adjust altitude with sliders or quick preset buttons
3. **View WiFi Heatmap**: Watch as the drone builds up a signal strength map in real-time

## 🛑 Stopping

Just press `Ctrl+C` in each terminal window to stop that service.

## ✨ What You Built

- **Next.js 16** with Turbopack for blazing-fast dev
- **TypeScript** for type safety
- **Framer Motion** for smooth animations
- **Konva** for high-performance 2D canvas rendering (WiFi heatmap)
- **Zustand** for lightweight state management
- **Tailwind CSS** for beautiful styling

Enjoy! 🎉

