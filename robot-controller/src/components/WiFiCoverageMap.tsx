import { useState, useEffect, useRef } from 'react'
import { Stage, Layer, Circle, Text, Line, Group } from 'react-konva'
import { MapPin, AlertCircle, Wifi, BarChart3, XCircle, Signal, Dog as DogIcon } from 'lucide-react'
import Konva from 'konva'

interface Position {
  x: number
  y: number
}

interface WiFiPoint {
  x: number
  y: number
  rssi: number
}

interface SuggestedPosition {
  x: number
  y: number
  signalStrength: number
  impact: 'high' | 'medium' | 'low'
}

const WIFI_ROUTERS = [
  { x: -1.5, y: 1.0, power: 20, name: 'Router 1' }
]

const CANVAS_WIDTH = 800
const CANVAS_HEIGHT = 600
const SCALE = 80

export default function WiFiCoverageMap({
  dronePosition,
  dogPositions,
  onSuggestedPositionClick
}: {
  dronePosition?: [number, number, number]
  dogPositions?: Position[]
  onSuggestedPositionClick?: (x: number, y: number) => void
}) {
  const stageRef = useRef<Konva.Stage>(null)
  const [heatmapData, setHeatmapData] = useState<Map<string, WiFiPoint>>(new Map())
  const [suggestedPositions, setSuggestedPositions] = useState<SuggestedPosition[]>([])
  const [coverage, setCoverage] = useState(0)
  const [deadZones, setDeadZones] = useState(0)
  const [avgSignal, setAvgSignal] = useState(-75)
  const [animationFrame, setAnimationFrame] = useState(0)
  const heatmapCanvasRef = useRef<HTMLCanvasElement>(null)
  const [showDogAmplification, setShowDogAmplification] = useState(true)

  // Animation loop - glacial waves
  useEffect(() => {
    let animationId: number
    let frameCount = 0
    
    const animate = () => {
      frameCount = (frameCount + 1) % 600
      setAnimationFrame(frameCount)
      animationId = requestAnimationFrame(animate)
    }
    
    animationId = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(animationId)
  }, [])

  // Calculate RSSI with realistic values
  const calculateRSSI = (droneX: number, droneY: number, droneZ: number, routerX: number, routerY: number) => {
    const distance3D = Math.sqrt(
      Math.pow(droneX - routerX, 2) + 
      Math.pow(droneY - routerY, 2) + 
      Math.pow(droneZ, 2)
    )
    const dist = Math.max(distance3D, 0.1)
    const pathLossExponent = 2.5
    const pathLoss = 10 * pathLossExponent * Math.log10(dist)
    // Return realistic WiFi RSSI values (-100 to 0 dBm range)
    return Math.max(-100, Math.min(0, -50 - pathLoss))
  }

  const getStrongestSignal = (x: number, y: number, z: number = 1.0, includeDogAmplification: boolean = false) => {
    let maxRSSI = -100
    WIFI_ROUTERS.forEach(router => {
      const rssi = calculateRSSI(x, y, z, router.x, router.y)
      if (rssi > maxRSSI) maxRSSI = rssi
    })
    
    // Dogs act as signal amplifiers/repeaters
    if (includeDogAmplification && dogPositions && dogPositions.length > 0) {
      dogPositions.forEach(dogPos => {
        const distanceToDog = Math.sqrt(
          Math.pow(x - dogPos.x, 2) + 
          Math.pow(y - dogPos.y, 2) + 
          Math.pow(z, 2)
        )
        
        // Each dog provides +15 dBm boost within 1.5m radius, fading to 0 at 3m
        if (distanceToDog < 3.0) {
          const dogBoost = 15 * Math.max(0, (3.0 - distanceToDog) / 3.0)
          maxRSSI = Math.min(0, maxRSSI + dogBoost)
        }
      })
    }
    
    return maxRSSI
  }

  // Update heatmap
  useEffect(() => {
    if (dronePosition) {
      const [x, y, z] = dronePosition
      const rssi = getStrongestSignal(x, y, z)
      const gridX = Math.round(x / 0.2) * 0.2
      const gridY = Math.round(y / 0.2) * 0.2
      const key = `${gridX.toFixed(1)},${gridY.toFixed(1)}`
      
      setHeatmapData(prev => {
        const newMap = new Map(prev)
        newMap.set(key, { x: gridX, y: gridY, rssi })
        return newMap
      })
    }
  }, [dronePosition])

  // Analyze coverage
  useEffect(() => {
    if (heatmapData.size === 0) return

    let totalRSSI = 0
    let excellentPoints = 0  // -50 dBm and above
    let goodPoints = 0       // -60 to -50 dBm
    let fairPoints = 0       // -70 to -60 dBm
    let poorPoints = 0       // -80 to -70 dBm
    let unusablePoints = 0   // Below -80 dBm
    
    const weakSpots: SuggestedPosition[] = []

    heatmapData.forEach(point => {
      totalRSSI += point.rssi
      
      if (point.rssi > -50) {
        excellentPoints++
      } else if (point.rssi > -60) {
        goodPoints++
      } else if (point.rssi > -70) {
        fairPoints++
      } else if (point.rssi > -80) {
        poorPoints++
      } else {
        unusablePoints++
      }
      
      // Weak spots are those with poor or unusable signal
      if (point.rssi <= -70) {
        weakSpots.push({
          x: point.x,
          y: point.y,
          signalStrength: point.rssi,
          impact: point.rssi <= -80 ? 'high' : 'medium'
        })
      }
    })

    const usablePoints = excellentPoints + goodPoints + fairPoints
    const totalPoints = heatmapData.size
    const coveragePercentage = Math.round((usablePoints / totalPoints) * 100)
    
    setCoverage(coveragePercentage)
    setDeadZones(unusablePoints)
    setAvgSignal(Math.round(totalRSSI / totalPoints))
    setSuggestedPositions(weakSpots.slice(0, 5))
  }, [heatmapData])

  const centerX = CANVAS_WIDTH / 2
  const centerY = CANVAS_HEIGHT / 2

  // Draw heatmap with proper smooth gradients
  useEffect(() => {
    const canvas = heatmapCanvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height
    const centerX = width / 2
    const centerY = height / 2
    const scale = 80

    // Clean white background
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, width, height)

    // Helper for smooth color interpolation
    const getColor = (rssi: number) => {
      // Map -90 dBm (poor) to -30 dBm (excellent)
      const t = Math.max(0, Math.min(1, (rssi + 90) / 60))
      
      let r, g, b, a
      
      if (t < 0.25) {
        // Blue (weak)
        const s = t / 0.25
        r = 50 + s * 30
        g = 100 + s * 100
        b = 220 + s * 35
        a = 0.4 + s * 0.2
      } else if (t < 0.5) {
        // Cyan/Teal
        const s = (t - 0.25) / 0.25
        r = 80 - s * 10
        g = 200 + s * 30
        b = 255 - s * 80
        a = 0.6 + s * 0.15
      } else if (t < 0.75) {
        // Yellow
        const s = (t - 0.5) / 0.25
        r = 70 + s * 185
        g = 230 + s * 25
        b = 175 * (1 - s)
        a = 0.75 + s * 0.15
      } else {
        // Orange to Red (strong)
        const s = (t - 0.75) / 0.25
        r = 255
        g = 255 - s * 105
        b = 0
        a = 0.9 + s * 0.1
      }
      
      return `rgba(${Math.floor(r)}, ${Math.floor(g)}, ${Math.floor(b)}, ${a})`
    }

    // Draw smooth gradient
    for (let py = 0; py < height; py += 2) {
      for (let px = 0; px < width; px += 2) {
        const x = (px - centerX) / scale
        const y = (centerY - py) / scale
        const rssi = getStrongestSignal(x, y, 1.5, showDogAmplification)
        ctx.fillStyle = getColor(rssi)
        ctx.fillRect(px, py, 2, 2)
      }
    }

    // Blur for smoothness
    ctx.filter = 'blur(6px)'
    ctx.drawImage(canvas, 0, 0)
    ctx.filter = 'none'

    // Draw minimal grid
    for (let i = -5; i <= 5; i++) {
      if (i === 0) {
        ctx.strokeStyle = 'rgba(100, 100, 100, 0.3)'
        ctx.lineWidth = 1.5
      } else {
        ctx.strokeStyle = 'rgba(150, 150, 150, 0.12)'
        ctx.lineWidth = 1
      }
      
      ctx.beginPath()
      ctx.moveTo(centerX + i * scale, 0)
      ctx.lineTo(centerX + i * scale, height)
      ctx.stroke()
      
      ctx.beginPath()
      ctx.moveTo(0, centerY + i * scale)
      ctx.lineTo(width, centerY + i * scale)
      ctx.stroke()
    }

    // Draw router cleanly
    WIFI_ROUTERS.forEach(router => {
      const routerX = centerX + router.x * scale
      const routerY = centerY - router.y * scale

      // Outer glow
      const glow = ctx.createRadialGradient(routerX, routerY, 0, routerX, routerY, 30)
      glow.addColorStop(0, 'rgba(255, 80, 0, 0.4)')
      glow.addColorStop(0.6, 'rgba(255, 120, 0, 0.15)')
      glow.addColorStop(1, 'rgba(255, 160, 0, 0)')
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(routerX, routerY, 30, 0, Math.PI * 2)
      ctx.fill()

      // Router icon
      ctx.fillStyle = '#ff5000'
      ctx.strokeStyle = '#ffffff'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.arc(routerX, routerY, 12, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()

      // Inner dot
      ctx.fillStyle = '#ffffff'
      ctx.beginPath()
      ctx.arc(routerX, routerY, 4, 0, Math.PI * 2)
      ctx.fill()

      // Label
      ctx.fillStyle = 'rgba(0, 0, 0, 0.85)'
      ctx.fillRect(routerX - 35, routerY - 35, 70, 20)
      ctx.strokeStyle = 'rgba(255, 80, 0, 0.8)'
      ctx.lineWidth = 2
      ctx.strokeRect(routerX - 35, routerY - 35, 70, 20)
      
      ctx.fillStyle = '#ffffff'
      ctx.font = 'bold 13px sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(router.name, routerX, routerY - 25)
    })

    // Draw drone position with glow
    if (dronePosition) {
      const droneX = centerX + dronePosition[0] * scale
      const droneY = centerY - dronePosition[1] * scale

      ctx.fillStyle = 'rgba(232, 0, 80, 0.2)'
      ctx.beginPath()
      ctx.arc(droneX, droneY, 20, 0, Math.PI * 2)
      ctx.fill()

      ctx.fillStyle = '#e80050'
      ctx.beginPath()
      ctx.arc(droneX, droneY, 7, 0, Math.PI * 2)
      ctx.fill()

      ctx.strokeStyle = '#fff'
      ctx.lineWidth = 2
      ctx.stroke()
    }

    // Draw dog positions with glow
    if (dogPositions && dogPositions.length > 0) {
      dogPositions.forEach(dogPos => {
        const dogX = centerX + dogPos.x * scale
        const dogY = centerY - dogPos.y * scale

        ctx.fillStyle = 'rgba(0, 128, 232, 0.15)'
        ctx.beginPath()
        ctx.arc(dogX, dogY, 18, 0, Math.PI * 2)
        ctx.fill()

        ctx.fillStyle = '#0080e8'
        ctx.beginPath()
        ctx.arc(dogX, dogY, 6, 0, Math.PI * 2)
        ctx.fill()

        ctx.strokeStyle = '#fff'
        ctx.lineWidth = 1.5
        ctx.stroke()
      })
    }
  }, [heatmapData, dronePosition, dogPositions, showDogAmplification])

  const getSignalColor = (rssi: number) => {
    const normalized = Math.max(0, Math.min(1, (rssi + 90) / 60))
    const hue = normalized * 120
    return `hsl(${hue}, 100%, 50%)`
  }

  return (
    <div style={{ padding: '1.5rem' }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        marginBottom: '1rem'
      }}>
        <Wifi size={20} style={{ color: 'var(--accent)' }} />
        <h2 style={{
          fontSize: '1rem',
          fontWeight: 600,
          margin: 0
        }}>
          WiFi Coverage Scanner
        </h2>
      </div>

      {/* Metrics */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '1rem',
        marginBottom: '1.5rem'
      }}>
        {[
          { label: 'Coverage', value: `${coverage}%`, Icon: BarChart3, color: 'var(--accent)' },
          { label: 'Dead Zones', value: deadZones, Icon: XCircle, color: 'var(--accent-secondary)' },
          { label: 'Avg Signal', value: `${avgSignal}dBm`, Icon: Signal, color: '#666' }
        ].map((metric, idx) => (
          <div key={idx} style={{
            background: 'rgba(255, 255, 255, 0.7)',
            border: '1px solid rgba(0, 0, 0, 0.1)',
            borderRadius: '0.625rem',
            padding: '1rem',
            transition: 'all 0.3s ease',
            cursor: 'default'
          }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLDivElement).style.background = 'rgba(255, 255, 255, 0.9)';
              (e.currentTarget as HTMLDivElement).style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.08)'
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLDivElement).style.background = 'rgba(255, 255, 255, 0.7)';
              (e.currentTarget as HTMLDivElement).style.boxShadow = 'none'
            }}
          >
            <div style={{
              fontSize: '0.65rem',
              color: 'var(--text-muted)',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              marginBottom: '0.5rem',
              fontWeight: 500,
              display: 'flex',
              alignItems: 'center',
              gap: '0.375rem'
            }}>
              <metric.Icon size={12} />
              {metric.label}
            </div>
            <div style={{
              fontSize: '1.5rem',
              fontWeight: 800,
              fontFamily: 'Menlo, monospace',
              color: metric.color
            }}>
              {metric.value}
            </div>
          </div>
        ))}
      </div>

      {/* Dog Amplification Toggle */}
      <div style={{
        marginBottom: '1.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'rgba(255, 255, 255, 0.7)',
        border: '1px solid rgba(0, 0, 0, 0.1)',
        borderRadius: '0.625rem',
        padding: '1rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <DogIcon size={20} style={{ color: 'var(--accent)' }} />
          </div>
          <div>
            <div style={{
              fontSize: '0.85rem',
              fontWeight: 600,
              marginBottom: '0.25rem'
            }}>
              Unitree Signal Amplification
            </div>
            <div style={{
              fontSize: '0.7rem',
              color: 'var(--text-muted)'
            }}>
              {showDogAmplification ? 'Showing enhanced coverage' : 'Showing base coverage only'}
            </div>
          </div>
        </div>
        <button
          onClick={() => setShowDogAmplification(!showDogAmplification)}
          style={{
            padding: '0.625rem 1.25rem',
            background: showDogAmplification ? 'var(--accent)' : 'rgba(0, 0, 0, 0.1)',
            color: showDogAmplification ? '#fff' : '#666',
            border: 'none',
            borderRadius: '0.5rem',
            fontSize: '0.75rem',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            textTransform: 'uppercase',
            letterSpacing: '0.05em'
          }}
          onMouseEnter={(e) => {
            if (!showDogAmplification) {
              (e.target as HTMLButtonElement).style.background = 'rgba(0, 0, 0, 0.15)'
            }
          }}
          onMouseLeave={(e) => {
            if (!showDogAmplification) {
              (e.target as HTMLButtonElement).style.background = 'rgba(0, 0, 0, 0.1)'
            }
          }}
        >
          {showDogAmplification ? 'On' : 'Off'}
        </button>
      </div>

      {/* WiFi Heatmap Visualization */}
      <div style={{
        border: '2px solid rgba(0, 0, 0, 0.1)',
        borderRadius: '0.625rem',
        marginBottom: '1.5rem',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.1)',
        overflow: 'hidden',
        background: 'linear-gradient(135deg, #fafbfc 0%, #f3f4f6 100%)',
        padding: '1rem'
      }}>
        <canvas
          ref={heatmapCanvasRef}
          width={800}
          height={400}
          style={{
            width: '100%',
            height: 'auto',
            border: '1px solid rgba(0, 0, 0, 0.08)',
            borderRadius: '0.5rem',
            display: 'block',
            imageRendering: 'crisp-edges'
          }}
        />
      </div>

      {/* Konva Canvas */}
      <div style={{
        border: '2px solid rgba(0, 0, 0, 0.1)',
        borderRadius: '0.625rem',
        marginBottom: '1.5rem',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.1)',
        overflow: 'hidden',
        background: 'linear-gradient(135deg, #fafbfc 0%, #f3f4f6 100%)',
        cursor: 'crosshair'
      }}>
        <Stage
          ref={stageRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          onClick={(e) => {
            if (!onSuggestedPositionClick) return
            const pos = e.target.getStage()?.getPointerPosition()
            if (!pos) return
            const x = (pos.x - centerX) / SCALE
            const y = (centerY - pos.y) / SCALE
            onSuggestedPositionClick(x, y)
          }}
        >
          <Layer>
            {/* Grid */}
            {Array.from({ length: 11 }).map((_, i) => (
              <Line
                key={`grid-v-${i}`}
                points={[centerX + (i - 5) * SCALE, 0, centerX + (i - 5) * SCALE, CANVAS_HEIGHT]}
                stroke="rgba(0, 0, 0, 0.05)"
                strokeWidth={1}
              />
            ))}
            {Array.from({ length: 11 }).map((_, i) => (
              <Line
                key={`grid-h-${i}`}
                points={[0, centerY + (i - 5) * SCALE, CANVAS_WIDTH, centerY + (i - 5) * SCALE]}
                stroke="rgba(0, 0, 0, 0.05)"
                strokeWidth={1}
              />
            ))}

            {/* Heatmap points */}
            {Array.from(heatmapData.values()).map((point, idx) => {
              const x = centerX + point.x * SCALE
              const y = centerY - point.y * SCALE
              const normalized = Math.max(0, Math.min(1, (point.rssi + 90) / 60))
              const baseRadius = 12 + normalized * 8
              const animatedRadius = baseRadius + Math.sin(animationFrame / 30 * Math.PI) * (baseRadius * 0.4)
              
              return (
                <Circle
                  key={`heat-${idx}`}
                  x={x}
                  y={y}
                  radius={animatedRadius}
                  fill={getSignalColor(point.rssi)}
                  opacity={0.4 + normalized * 0.3}
                />
              )
            })}

            {/* WiFi Routers with outward waves */}
            {WIFI_ROUTERS.map((router, idx) => {
              const routerX = centerX + router.x * SCALE
              const routerY = centerY - router.y * SCALE

              return (
                <Group key={`router-${idx}`}>
                  {/* Continuous outward flowing waves */}
                  {Array.from({ length: 3 }).map((_, waveIdx) => {
                    const waveStart = waveIdx * 200
                    const wavePhase = (animationFrame - waveStart + 600) % 600
                    const maxRadius = 180
                    const currentRadius = (wavePhase / 600) * maxRadius
                    const waveOpacity = Math.max(0, 1 - wavePhase / 600) * 0.6
                    
                    return (
                      <Circle
                        key={`wave-${waveIdx}`}
                        x={routerX}
                        y={routerY}
                        radius={currentRadius}
                        stroke="rgba(74, 144, 226, 1)"
                        strokeWidth={2}
                        opacity={waveOpacity}
                      />
                    )
                  })}

                  {/* Router center glow */}
                  <Circle
                    x={routerX}
                    y={routerY}
                    radius={14}
                    fill="#4a90e2"
                    opacity={0.9}
                    shadowColor="rgba(74, 144, 226, 0.8)"
                    shadowBlur={12}
                    shadowOpacity={0.7}
                  />
                  <Circle
                    x={routerX}
                    y={routerY}
                    radius={6}
                    fill="#fff"
                  />

                  {/* Router label */}
                  <Text
                    x={routerX - 40}
                    y={routerY + 20}
                    text={router.name}
                    fontSize={11}
                    fontFamily="monospace"
                    fill="#1e40af"
                    fontStyle="bold"
                    align="center"
                    width={80}
                  />
                </Group>
              )
            })}

            {/* Origin crosshair */}
            <Line points={[centerX - 15, centerY, centerX + 15, centerY]} stroke="rgba(0, 128, 232, 0.2)" strokeWidth={2} />
            <Line points={[centerX, centerY - 15, centerX, centerY + 15]} stroke="rgba(0, 128, 232, 0.2)" strokeWidth={2} />

            {/* Unitree Go1 - show all of them */}
            {dogPositions && dogPositions.map((dogPos, dogIdx) => (
              <Group key={`dog-${dogIdx}`}>
                {/* Unitree amplification circles - only show when toggle is ON */}
                {showDogAmplification && (
                  <>
                    {/* Outward flowing waves - like router */}
                    {Array.from({ length: 3 }).map((_, waveIdx) => {
                      const waveStart = waveIdx * 200
                      const wavePhase = (animationFrame - waveStart + 600) % 600
                      const maxRadius = 3 * SCALE
                      const currentRadius = (wavePhase / 600) * maxRadius
                      const waveOpacity = Math.max(0, 1 - wavePhase / 600) * 0.6
                      
                      return (
                        <Circle
                          key={`dog-wave-${dogIdx}-${waveIdx}`}
                          x={centerX + dogPos.x * SCALE}
                          y={centerY - dogPos.y * SCALE}
                          radius={currentRadius}
                          stroke="rgba(0, 255, 128, 1)"
                          strokeWidth={2}
                          opacity={waveOpacity}
                        />
                      )
                    })}
                    
                    {/* Strong amplification zone - 1.5m radius */}
                    <Circle
                      x={centerX + dogPos.x * SCALE}
                      y={centerY - dogPos.y * SCALE}
                      radius={1.5 * SCALE}
                      fill="rgba(0, 255, 128, 0.08)"
                      stroke="rgba(0, 255, 128, 0.5)"
                      strokeWidth={1}
                    />
                  </>
                )}
                
                {/* Unitree marker */}
                <Circle
                  x={centerX + dogPos.x * SCALE}
                  y={centerY - dogPos.y * SCALE}
                  radius={7}
                  fill={showDogAmplification ? "#00ff80" : "#0080e8"}
                  shadowColor={showDogAmplification ? "rgba(0, 255, 128, 0.6)" : "rgba(0, 128, 232, 0.6)"}
                  shadowBlur={10}
                  shadowOpacity={0.7}
                />
                <Circle
                  x={centerX + dogPos.x * SCALE}
                  y={centerY - dogPos.y * SCALE}
                  radius={2.5}
                  fill="#fff"
                />
                <Text
                  x={centerX + dogPos.x * SCALE - 15}
                  y={centerY - dogPos.y * SCALE - 20}
                  text={`Unitree Go1 #${dogIdx + 1}`}
                  fontSize={10}
                  fontFamily="monospace"
                  fill={showDogAmplification ? "#00ff80" : "#0080e8"}
                  fontStyle="bold"
                />
              </Group>
            ))}
          </Layer>
        </Stage>
      </div>

      {/* Suggested Positions */}
      {suggestedPositions.length > 0 && (
        <div style={{
          background: 'rgba(255, 255, 255, 0.7)',
          border: '1px solid rgba(0, 0, 0, 0.1)',
          borderRadius: '0.625rem',
          padding: '1rem'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            marginBottom: '1rem'
          }}>
            <AlertCircle size={16} style={{ color: 'var(--accent-secondary)' }} />
            <h3 style={{
              fontSize: '0.85rem',
              fontWeight: 600,
              margin: 0,
              textTransform: 'uppercase',
              letterSpacing: '0.05em'
            }}>
              Deploy Unitree to Weak Spots
            </h3>
          </div>

          <div style={{
            display: 'grid',
            gap: '0.75rem'
          }}>
            {suggestedPositions.map((pos, idx) => (
              <div
                key={idx}
                onClick={() => onSuggestedPositionClick?.(pos.x, pos.y)}
                style={{
                  padding: '0.75rem',
                  background: pos.impact === 'high' 
                    ? 'rgba(232, 0, 78, 0.08)'
                    : 'rgba(74, 144, 226, 0.08)',
                  border: pos.impact === 'high'
                    ? '1px solid rgba(232, 0, 78, 0.2)'
                    : '1px solid rgba(74, 144, 226, 0.2)',
                  borderRadius: '0.5rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.background = pos.impact === 'high'
                    ? 'rgba(232, 0, 78, 0.15)'
                    : 'rgba(74, 144, 226, 0.15)';
                  (e.currentTarget as HTMLDivElement).style.transform = 'translateX(4px)'
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.background = pos.impact === 'high'
                    ? 'rgba(232, 0, 78, 0.08)'
                    : 'rgba(74, 144, 226, 0.08)';
                  (e.currentTarget as HTMLDivElement).style.transform = 'translateX(0)'
                }}
              >
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem'
                }}>
                  <MapPin size={14} style={{
                    color: pos.impact === 'high' ? 'var(--accent-secondary)' : 'var(--accent)'
                  }} />
                  <div>
                    <div style={{
                      fontSize: '0.7rem',
                      fontWeight: 600,
                      color: 'var(--text-primary)',
                      fontFamily: 'Menlo, monospace'
                    }}>
                      ({pos.x.toFixed(1)}, {pos.y.toFixed(1)})
                    </div>
                    <div style={{
                      fontSize: '0.6rem',
                      color: 'var(--text-muted)',
                      textTransform: 'uppercase'
                    }}>
                      {pos.impact === 'high' ? 'Critical' : 'Weak'} • {pos.signalStrength.toFixed(0)} dBm
                    </div>
                  </div>
                </div>
                <div style={{
                  fontSize: '0.65rem',
                  color: 'var(--text-muted)',
                  fontWeight: 500,
                  background: 'rgba(0, 0, 0, 0.05)',
                  padding: '0.25rem 0.5rem',
                  borderRadius: '0.375rem'
                }}>
                  Deploy →
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
