import { useState, useEffect } from 'react'
import { MapPin, Zap, TrendingUp } from 'lucide-react'
import axios from 'axios'
import { useRobotStore } from '../stores/robotStore'

interface DogControllerProps {
  dogId: string
  dogName: string
  apiPort: number
}

export default function DogController({ dogId, dogName, apiPort }: DogControllerProps) {
  const { dogs, dogsOnline, setDogStatus, setDogOnline } = useRobotStore()
  const dogStatus = dogs[dogId]
  const online = dogsOnline[dogId]
  const [targetX, setTargetX] = useState(0)
  const [targetY, setTargetY] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [animationFrame, setAnimationFrame] = useState(0)

  // Animation loop for expanding circles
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

  useEffect(() => {
    const poll = async () => {
      try {
        const res = await axios.get(`http://localhost:${apiPort}/status`)
        setDogStatus(dogId, res.data)
        setDogOnline(dogId, true)
      } catch (error) {
        setDogOnline(dogId, false)
        console.error(`Polling error for ${dogName}:`, error)
      }
    }

    const interval = setInterval(poll, 1000)
    poll()
    return () => clearInterval(interval)
  }, [dogId, apiPort, setDogStatus, setDogOnline, dogName])

  const handleGoTo = async (x: number, y: number) => {
    setIsLoading(true)
    try {
      await axios.post(`http://localhost:${apiPort}/goto`, { x, y })
      setTargetX(x)
      setTargetY(y)
    } catch (error) {
      console.error('Failed to send command:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleStop = async () => {
    setIsLoading(true)
    try {
      await axios.post(`http://localhost:${apiPort}/stop`, {})
      setTargetX(0)
      setTargetY(0)
    } catch (error) {
      console.error('Failed to stop:', error)
    } finally {
      setIsLoading(false)
    }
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
          <MapPin size={18} style={{ color: 'var(--accent)' }} />
          <h2 style={{
            fontSize: '1rem',
            fontWeight: 600,
            margin: 0
          }}>
            {dogName}
          </h2>
          <div style={{
            marginLeft: 'auto',
            width: '0.375rem',
            height: '0.375rem',
            borderRadius: '50%',
            background: online ? 'var(--accent)' : '#666',
            animation: online ? 'glow 2s ease-in-out infinite' : 'none'
          }} />
        </div>
        <div style={{
          fontSize: '0.7rem',
          color: 'var(--text-secondary)',
          fontFamily: 'Menlo, monospace',
          letterSpacing: '0.05em'
        }}>
          {online ? 'ONLINE' : 'OFFLINE'}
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
          }}>Position</div>
          <div style={{
            fontSize: '0.95rem',
            fontFamily: 'Menlo, monospace',
            fontWeight: 600,
            color: 'var(--accent)'
          }}>
            {dogStatus?.current_position 
              ? `${dogStatus.current_position.x.toFixed(1)}, ${dogStatus.current_position.y.toFixed(1)}`
              : '--'}
          </div>
        </div>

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
          }}>Distance</div>
          <div style={{
            fontSize: '0.95rem',
            fontFamily: 'Menlo, monospace',
            fontWeight: 600,
            color: 'var(--accent-secondary)'
          }}>
            {dogStatus?.distance_to_target !== undefined 
              ? `${dogStatus.distance_to_target.toFixed(2)}m`
              : '--'}
          </div>
        </div>
      </div>

      {/* Manual Input Controls - Moved above map */}
      <div style={{ marginBottom: '1.5rem' }}>
        <div style={{
          fontSize: '0.65rem',
          color: 'var(--text-muted)',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          marginBottom: '0.75rem',
          fontWeight: 500
        }}>Set Target Position</div>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr auto',
          gap: '0.5rem'
        }}>
          <input
            type="number"
            step="0.1"
            value={targetX}
            onChange={(e) => setTargetX(Number(e.target.value))}
            placeholder="X"
            style={{
              padding: '0.625rem',
              border: '1px solid rgba(0, 0, 0, 0.15)',
              borderRadius: '0.625rem',
              fontFamily: 'Menlo, monospace',
              fontSize: '0.75rem',
              background: 'rgba(255, 255, 255, 0.8)'
            }}
          />
          <input
            type="number"
            step="0.1"
            value={targetY}
            onChange={(e) => setTargetY(Number(e.target.value))}
            placeholder="Y"
            style={{
              padding: '0.625rem',
              border: '1px solid rgba(0, 0, 0, 0.15)',
              borderRadius: '0.625rem',
              fontFamily: 'Menlo, monospace',
              fontSize: '0.75rem',
              background: 'rgba(255, 255, 255, 0.8)'
            }}
          />
          <button
            onClick={() => handleGoTo(targetX, targetY)}
            disabled={!online || isLoading}
            style={{
              background: 'var(--accent)',
              color: '#fff',
              border: 'none',
              borderRadius: '0.625rem',
              padding: '0.625rem 1.25rem',
              fontSize: '0.75rem',
              fontWeight: 600,
              cursor: online ? 'pointer' : 'not-allowed',
              opacity: (!online || isLoading) ? 0.45 : 1,
              transition: 'all 0.15s ease',
              whiteSpace: 'nowrap'
            }}
          >
            Go
          </button>
        </div>
      </div>

      {/* Position Map */}
      <div style={{ marginBottom: '1.5rem' }}>
        <div style={{
          fontSize: '0.65rem',
          color: 'var(--text-muted)',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          marginBottom: '0.75rem',
          fontWeight: 500
        }}>Map</div>
        <div style={{
          position: 'relative',
          width: '100%',
          paddingBottom: '100%',
          background: 'rgba(255, 255, 255, 0.7)',
          border: '1px solid rgba(0, 0, 0, 0.1)',
          borderRadius: '0.625rem',
          overflow: 'hidden',
          cursor: 'crosshair'
        }}
        onClick={(e) => {
          const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect()
          const x = ((e.clientX - rect.left) / rect.width - 0.5) * 4
          const y = ((0.5 - (e.clientY - rect.top) / rect.height)) * 4
          handleGoTo(x, y)
        }}>
          <div style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            {/* Grid lines */}
            <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
              {/* Center crosshair */}
              <line x1="0%" y1="50%" x2="100%" y2="50%" stroke="rgba(0, 128, 232, 0.2)" strokeWidth="1" />
              <line x1="50%" y1="0%" x2="50%" y2="100%" stroke="rgba(0, 128, 232, 0.2)" strokeWidth="1" />
              
              {/* Quadrant lines */}
              <line x1="25%" y1="0%" x2="25%" y2="100%" stroke="rgba(0, 128, 232, 0.1)" strokeWidth="0.5" />
              <line x1="75%" y1="0%" x2="75%" y2="100%" stroke="rgba(0, 128, 232, 0.1)" strokeWidth="0.5" />
              <line x1="0%" y1="25%" x2="100%" y2="25%" stroke="rgba(0, 128, 232, 0.1)" strokeWidth="0.5" />
              <line x1="0%" y1="75%" x2="100%" y2="75%" stroke="rgba(0, 128, 232, 0.1)" strokeWidth="0.5" />
            </svg>

            {/* Current position with expanding circles animation */}
            {dogStatus?.current_position && (
              <>
                {/* Expanding circles */}
                {Array.from({ length: 3 }).map((_, ringIdx) => {
                  const progress = ((animationFrame + ringIdx * 200) % 600) / 600
                  const radius = 8 + progress * 35
                  const opacity = (1 - progress) * 0.5
                  
                  return (
                    <div
                      key={`ring-${ringIdx}`}
                      style={{
                        position: 'absolute',
                        left: `${50 + (dogStatus.current_position.x / 4) * 50}%`,
                        top: `${50 - (dogStatus.current_position.y / 4) * 50}%`,
                        transform: 'translate(-50%, -50%)',
                        width: `${radius * 2}px`,
                        height: `${radius * 2}px`,
                        border: '2px solid rgba(0, 128, 232, 0.8)',
                        borderRadius: '50%',
                        opacity: opacity,
                        pointerEvents: 'none',
                        zIndex: 8 + ringIdx
                      }}
                    />
                  )
                })}
                
                {/* Center dot */}
                <div style={{
                  position: 'absolute',
                  left: `${50 + (dogStatus.current_position.x / 4) * 50}%`,
                  top: `${50 - (dogStatus.current_position.y / 4) * 50}%`,
                  transform: 'translate(-50%, -50%)',
                  width: '12px',
                  height: '12px',
                  background: 'var(--accent)',
                  borderRadius: '50%',
                  boxShadow: '0 0 12px rgba(0, 128, 232, 0.5)',
                  zIndex: 10
                }} />
              </>
            )}

            {/* Target position dot */}
            {targetX !== undefined && targetY !== undefined && (
              <div style={{
                position: 'absolute',
                left: `${50 + (targetX / 4) * 50}%`,
                top: `${50 - (targetY / 4) * 50}%`,
                transform: 'translate(-50%, -50%)',
                width: '8px',
                height: '8px',
                background: 'rgba(232, 0, 78, 0.8)',
                borderRadius: '50%',
                border: '2px solid rgba(232, 0, 78, 0.5)',
                zIndex: 9
              }} />
            )}

            {/* Labels */}
            <div style={{
              position: 'absolute',
              top: '4px',
              right: '4px',
              fontSize: '0.6rem',
              color: 'var(--text-muted)',
              fontFamily: 'Menlo, monospace'
            }}>2m</div>
            <div style={{
              position: 'absolute',
              bottom: '4px',
              left: '4px',
              fontSize: '0.6rem',
              color: 'var(--text-muted)',
              fontFamily: 'Menlo, monospace'
            }}>-2m</div>
          </div>
        </div>
      </div>

      {/* Stop Button */}
      <button
        onClick={handleStop}
        disabled={!online || isLoading}
        style={{
          width: '100%',
          background: 'rgba(212, 48, 48, 0.1)',
          color: '#d43030',
          border: '1px solid rgba(212, 48, 48, 0.3)',
          borderRadius: '0.625rem',
          padding: '0.75rem',
          fontSize: '0.75rem',
          fontWeight: 600,
          cursor: online ? 'pointer' : 'not-allowed',
          opacity: (!online || isLoading) ? 0.45 : 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.375rem',
          transition: 'all 0.15s ease',
          textTransform: 'uppercase',
          letterSpacing: '0.05em'
        }}
      >
        <TrendingUp size={14} />
        Stop
      </button>
    </div>
  )
}
