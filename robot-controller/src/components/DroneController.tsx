import { useState, useEffect } from 'react'
import { Plane, ArrowUp, ArrowDown, Minus, Square } from 'lucide-react'
import axios from 'axios'
import { useRobotStore } from '../stores/robotStore'

interface DroneControllerProps {
  apiPort?: number
}

export default function DroneController({ apiPort = 8003 }: DroneControllerProps) {
  const { droneStatus, droneOnline, setDroneStatus, setDroneOnline } = useRobotStore()
  const [targetZ, setTargetZ] = useState(1.5)
  const [isLoading, setIsLoading] = useState(false)
  const [altitudeHistory, setAltitudeHistory] = useState<number[]>([])

  useEffect(() => {
    const poll = async () => {
      try {
        const res = await axios.get(`http://localhost:${apiPort}/status`)
        setDroneStatus(res.data)
        setDroneOnline(true)
        
        // Track altitude history (keep last 30 seconds)
        if (res.data.position && res.data.position[2] !== undefined) {
          setAltitudeHistory(prev => {
            const newHistory = [...prev, res.data.position[2]]
            console.log('Altitude history updated:', newHistory.length, 'points')
            return newHistory.slice(-30)
          })
        }
      } catch (error) {
        setDroneOnline(false)
        console.error('Polling error:', error)
      }
    }

    const interval = setInterval(poll, 1000)
    poll() // Call immediately on mount
    return () => clearInterval(interval)
  }, [apiPort, setDroneStatus, setDroneOnline])

  const handleGoTo = async (z: number) => {
    setIsLoading(true)
    try {
      await axios.post(`http://localhost:${apiPort}/goto`, { x: 0, y: 0, z })
      setTargetZ(z)
    } catch (error) {
      console.error('Failed to send command:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const adjustAltitude = (delta: number) => {
    const newZ = Math.max(0, Math.min(3, targetZ + delta))
    setTargetZ(newZ)
    handleGoTo(newZ)
  }

  return (
    <div className="glass" style={{ padding: '1.5rem' }}>
      {/* Header */}
      <div style={{ marginBottom: '1.5rem' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          marginBottom: '0.75rem'
        }}>
          <Plane size={18} style={{ color: 'var(--accent-secondary)' }} />
          <h2 style={{
            fontSize: '1rem',
            fontWeight: 600,
            margin: 0
          }}>
            Skydio X2
          </h2>
          <div style={{
            marginLeft: 'auto',
            width: '0.375rem',
            height: '0.375rem',
            borderRadius: '50%',
            background: droneOnline ? 'var(--accent-secondary)' : '#666',
            animation: droneOnline ? 'glow 2s ease-in-out infinite' : 'none'
          }} />
        </div>
        <div style={{
          fontSize: '0.7rem',
          color: 'var(--text-secondary)',
          fontFamily: 'Menlo, monospace',
          letterSpacing: '0.05em'
        }}>
          {droneOnline ? 'ONLINE' : 'OFFLINE'}
        </div>
      </div>

      {/* Status Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '1rem',
        marginBottom: '1.5rem'
      }}>
        <div style={{
          background: 'rgba(255, 255, 255, 0.7)',
          border: '1px solid rgba(0, 0, 0, 0.1)',
          borderRadius: '0.625rem',
          padding: '0.75rem'
        }}>
          <div style={{
            fontSize: '0.65rem',
            color: 'var(--text-muted)',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            marginBottom: '0.5rem'
          }}>Altitude</div>
          <div style={{
            fontSize: '0.95rem',
            fontFamily: 'Menlo, monospace',
            fontWeight: 600,
            color: 'var(--accent-secondary)'
          }}>
            {droneStatus?.position?.[2] !== undefined ? `${droneStatus.position[2].toFixed(2)}m` : '--'}
          </div>
        </div>

        <div style={{
          background: 'rgba(0, 0, 0, 0.03)',
          border: '1px solid rgba(0, 0, 0, 0.08)',
          borderRadius: '0.5rem',
          padding: '0.75rem'
        }}>
          <div style={{
            fontSize: '0.65rem',
            color: 'var(--text-muted)',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            marginBottom: '0.5rem'
          }}>Velocity</div>
          <div style={{
            fontSize: '0.95rem',
            fontFamily: 'Menlo, monospace',
            fontWeight: 600,
            color: 'var(--text-secondary)'
          }}>
            {droneStatus?.velocity
              ? `${Math.sqrt(
                  droneStatus.velocity[0] ** 2 + 
                  droneStatus.velocity[1] ** 2 + 
                  droneStatus.velocity[2] ** 2
                ).toFixed(2)} m/s`
              : '--'}
          </div>
        </div>
      </div>

      {/* Altitude Graph */}
      <div style={{
        marginBottom: '1.5rem'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '0.75rem'
        }}>
          <div style={{
            fontSize: '0.65rem',
            color: 'var(--text-muted)',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            fontWeight: 500
          }}>
            Altitude History
          </div>
          <div style={{
            fontSize: '1rem',
            fontWeight: 800,
            fontFamily: 'Menlo, monospace',
            color: 'var(--accent-secondary)',
            key: `altitude-${altitudeHistory.length}`
          }}>
            {droneStatus?.position?.[2] !== undefined ? `${droneStatus.position[2].toFixed(2)}m` : '--'}
          </div>
        </div>

        {/* Graph container with Y-axis */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'auto 1fr',
          gap: '0.5rem',
          alignItems: 'stretch'
        }}>
          {/* Y-axis labels - Dynamic scaling */}
          {(() => {
            const maxAltitude = Math.max(...altitudeHistory, droneStatus?.position?.[2] ?? 0, 3)
            const roundedMax = Math.ceil(maxAltitude / 0.5) * 0.5 // Round to nearest 0.5m
            const yLabels = []
            for (let i = 0; i <= 4; i++) {
              yLabels.push((roundedMax / 4) * i)
            }
            
            return (
              <div style={{
                display: 'flex',
                flexDirection: 'column-reverse',
                fontSize: '0.55rem',
                color: 'var(--text-muted)',
                fontFamily: 'Menlo, monospace',
                textAlign: 'right',
                minWidth: '35px',
                justifyContent: 'space-between'
              }}>
                {yLabels.map((alt, idx) => (
                  <div key={`y-label-${idx}`}>
                    {alt.toFixed(1)}m
                  </div>
                ))}
              </div>
            )
          })()}

          {/* Graph SVG and X-axis labels wrapper */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {/* Graph */}
            {(() => {
              const maxAltitude = Math.max(...altitudeHistory, droneStatus?.position?.[2] ?? 0, 3)
              const roundedMax = Math.ceil(maxAltitude / 0.5) * 0.5 // Round to nearest 0.5m
              const gridLines = []
              for (let i = 0; i <= 4; i++) {
                gridLines.push((roundedMax / 4) * i)
              }
              
              const getY = (altitude: number) => 100 - (altitude / roundedMax) * 100
              
              return (
                <svg
                  key={`graph-${altitudeHistory.length}-${roundedMax}`}
                  style={{
                    width: '100%',
                    height: '100px',
                    background: 'linear-gradient(180deg, rgba(232, 0, 78, 0.05) 0%, rgba(232, 0, 78, 0.02) 100%)',
                    border: '1px solid rgba(232, 0, 78, 0.15)',
                    borderRadius: '0.625rem',
                    display: 'block'
                  }}
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                >
                  {/* Grid lines */}
                  {gridLines.map((alt, idx) => (
                    <line
                      key={`grid-${idx}`}
                      x1="0"
                      y1={getY(alt)}
                      x2="100"
                      y2={getY(alt)}
                      stroke={idx === 0 ? 'rgba(232, 0, 78, 0.2)' : 'rgba(232, 0, 78, 0.1)'}
                      strokeWidth="0.5"
                    />
                  ))}

                  {/* Path curve - area under line */}
                  {altitudeHistory.length > 1 && (
                    <path
                      d={`M ${altitudeHistory.map((v, i) => `${(i / (altitudeHistory.length - 1)) * 100},${getY(v)}`).join(' L ')} L 100,100 L 0,100 Z`}
                      fill="url(#areaGradient)"
                      opacity="0.6"
                    />
                  )}

                  {/* Path curve - line */}
                  {altitudeHistory.length > 1 && (
                    <path
                      d={`M ${altitudeHistory.map((v, i) => `${(i / (altitudeHistory.length - 1)) * 100},${getY(v)}`).join(' L ')}`}
                      stroke="var(--accent-secondary)"
                      strokeWidth="1.5"
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}

                  {/* Current point dot */}
                  {altitudeHistory.length > 0 && droneStatus?.position?.[2] !== undefined && (
                    <circle
                      cx="100"
                      cy={getY(droneStatus.position[2])}
                      r="1.5"
                      fill="var(--accent-secondary)"
                      filter="drop-shadow(0 0 2px rgba(232, 0, 78, 0.8))"
                    />
                  )}

                  {/* Gradient definition */}
                  <defs>
                    <linearGradient id="areaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="var(--accent-secondary)" stopOpacity="0.3" />
                      <stop offset="100%" stopColor="var(--accent-secondary)" stopOpacity="0.05" />
                    </linearGradient>
                  </defs>
                </svg>
              )
            })()}

            {/* X-axis labels */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '0.6rem',
              color: 'var(--text-muted)',
              fontFamily: 'Menlo, monospace'
            }}>
              <span>0s</span>
              <span>30s</span>
            </div>
          </div>
        </div>
      </div>

      {/* Altitude Input */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '0.5rem',
        marginBottom: '1rem'
      }}>
        <input
          type="number"
          step="0.1"
          min="0"
          max="3"
          value={targetZ}
          onChange={(e) => setTargetZ(Number(e.target.value))}
          style={{
            fontFamily: 'Menlo, monospace',
            fontSize: '0.75rem'
          }}
        />
        <button
          onClick={() => handleGoTo(targetZ)}
          disabled={!droneOnline || isLoading}
          style={{
            background: 'var(--accent-secondary)',
            color: '#fff',
            border: 'none',
            borderRadius: '0.625rem',
            padding: '0.625rem 1rem',
            fontSize: '0.75rem',
            fontWeight: 600,
            cursor: droneOnline ? 'pointer' : 'not-allowed',
            opacity: (!droneOnline || isLoading) ? 0.45 : 1,
            transition: 'all 0.15s ease'
          }}
        >
          Go
        </button>
      </div>

      {/* Quick Controls */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '0.5rem',
        marginBottom: '1.5rem'
      }}>
        <button
          onClick={() => adjustAltitude(0.5)}
          disabled={!droneOnline || isLoading}
          style={{
            background: 'rgba(34, 197, 94, 0.12)',
            border: '1px solid rgba(34, 197, 94, 0.3)',
            color: '#16a34a',
            borderRadius: '0.625rem',
            padding: '0.75rem 0.5rem',
            fontSize: '0.65rem',
            fontWeight: 500,
            cursor: droneOnline ? 'pointer' : 'not-allowed',
            opacity: (!droneOnline || isLoading) ? 0.45 : 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.375rem',
            transition: 'all 0.15s ease'
          }}
        >
          <ArrowUp size={16} />
          +0.5m
        </button>

        <button
          onClick={() => handleGoTo(targetZ)}
          disabled={!droneOnline || isLoading}
          style={{
            background: 'rgba(59, 130, 246, 0.12)',
            border: '1px solid rgba(59, 130, 246, 0.3)',
            color: '#3b82f6',
            borderRadius: '0.625rem',
            padding: '0.75rem 0.5rem',
            fontSize: '0.65rem',
            fontWeight: 500,
            cursor: droneOnline ? 'pointer' : 'not-allowed',
            opacity: (!droneOnline || isLoading) ? 0.45 : 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.375rem',
            transition: 'all 0.15s ease'
          }}
        >
          <Minus size={16} />
          Hold
        </button>

        <button
          onClick={() => adjustAltitude(-0.5)}
          disabled={!droneOnline || isLoading}
          style={{
            background: 'rgba(249, 115, 22, 0.12)',
            border: '1px solid rgba(249, 115, 22, 0.3)',
            color: '#f97316',
            borderRadius: '0.625rem',
            padding: '0.75rem 0.5rem',
            fontSize: '0.65rem',
            fontWeight: 500,
            cursor: droneOnline ? 'pointer' : 'not-allowed',
            opacity: (!droneOnline || isLoading) ? 0.45 : 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.375rem',
            transition: 'all 0.15s ease'
          }}
        >
          <ArrowDown size={16} />
          -0.5m
        </button>
      </div>

      {/* Landing Button */}
      <button
        style={{
          width: '100%',
          background: '#d43030',
          color: 'white',
          border: 'none',
          borderRadius: '0.625rem',
          padding: '0.75rem',
          fontSize: '0.75rem',
          fontWeight: 600,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.375rem',
          transition: 'all 0.15s ease',
          textTransform: 'uppercase',
          letterSpacing: '0.05em'
        }}
        onClick={() => handleGoTo(0)}
        disabled={!droneOnline || isLoading}
      >
        <Square size={14} />
        Land
      </button>
    </div>
  )
}
