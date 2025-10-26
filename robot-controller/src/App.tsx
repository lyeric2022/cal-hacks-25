import { useState, useEffect } from 'react'
import './App.css'
import DogController from './components/DogController'
import DroneController from './components/DroneController'
import WiFiCoverageMap from './components/WiFiCoverageMap'
import OrchestratorChat from './components/OrchestratorChat'
import { useRobotStore } from './stores/robotStore'
import { Zap, Bot, Drone, MessageCircle } from 'lucide-react'

type TabType = 'dog1' | 'dog2' | 'dog3' | 'drone' | 'orchestrator'

function App() {
  const { dogs, droneStatus, dogsOnline, droneOnline } = useRobotStore()
  const [mounted, setMounted] = useState(false)
  const [activeTab, setActiveTab] = useState<TabType>('dog1')

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  const handleSuggestedPosition = (_x: number, _y: number) => {
    // TODO: Implement suggested position handler
  }

  const tabs = [
    { id: 'dog1' as TabType, label: 'Unitree Go1 #1', icon: Bot, online: dogsOnline['dog1'] },
    { id: 'dog2' as TabType, label: 'Unitree Go1 #2', icon: Bot, online: dogsOnline['dog2'] },
    { id: 'dog3' as TabType, label: 'Unitree Go1 #3', icon: Bot, online: dogsOnline['dog3'] },
    { id: 'drone' as TabType, label: 'Skydio', icon: Drone, online: droneOnline },
    { id: 'orchestrator' as TabType, label: 'Orchestrator', icon: MessageCircle, online: true },
  ]

  return (
    <main className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      {/* Content */}
      <div style={{ position: 'relative', zIndex: 10 }}>
        {/* Header */}
        <header style={{
          padding: '2.5rem 2rem 1.5rem',
          borderBottom: '1px solid var(--border-color)',
          marginBottom: '2rem',
          background: 'rgba(255, 255, 255, 0.5)',
          backdropFilter: 'blur(4px)'
        }}>
          <div style={{
            maxWidth: '1400px',
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            gap: '1rem'
          }}>
            <div style={{
              padding: '0.5rem',
              background: 'var(--accent)',
              borderRadius: '0.4rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Zap size={20} style={{ color: '#000' }} />
            </div>
            <div>
              <h1 style={{
                fontSize: '1.5rem',
                fontWeight: 600,
                letterSpacing: '-0.015em',
                marginBottom: '0.25rem',
                color: 'var(--text-primary)'
              }}>
                Robot Control Center
              </h1>
              <p style={{
                fontSize: '0.7rem',
                color: 'var(--text-secondary)',
                fontFamily: 'Menlo, monospace',
                fontWeight: 500,
                letterSpacing: '0.1em',
                textTransform: 'uppercase'
              }}>
                Drone Scanning • Dog Deployment • WiFi Optimization
              </p>
            </div>
          </div>
        </header>

        {/* Tab Navigation */}
        <div style={{
          maxWidth: '1400px',
          margin: '0 auto',
          padding: '0 2rem',
          marginBottom: '2rem'
        }}>
          <div style={{
            display: 'flex',
            gap: '0.5rem',
            borderBottom: '1px solid var(--border-color)',
            paddingBottom: '0'
          }}>
            {tabs.map(tab => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    padding: '1rem 1.5rem',
                    background: activeTab === tab.id ? 'rgba(0, 212, 255, 0.1)' : 'transparent',
                    border: 'none',
                    borderBottom: activeTab === tab.id ? '2px solid var(--accent)' : '2px solid transparent',
                    color: activeTab === tab.id ? 'var(--accent)' : 'var(--text-secondary)',
                    cursor: 'pointer',
                    fontSize: '0.9rem',
                    fontWeight: 500,
                    transition: 'all 0.2s ease',
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontFamily: 'inherit'
                  }}
                  onMouseEnter={(e) => {
                    if (activeTab !== tab.id) {
                      (e.target as HTMLButtonElement).style.color = 'var(--text-primary)'
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (activeTab !== tab.id) {
                      (e.target as HTMLButtonElement).style.color = 'var(--text-secondary)'
                    }
                  }}
                >
                  <Icon size={16} />
                  {tab.label}
                  {tab.online && (
                    <div style={{
                      width: '6px',
                      height: '6px',
                      borderRadius: '50%',
                      background: activeTab === tab.id ? 'var(--accent)' : 'rgba(0, 212, 255, 0.5)',
                      animation: 'glow 2s ease-in-out infinite'
                    }} />
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Main Content */}
        <div style={{
          maxWidth: activeTab === 'orchestrator' ? '1000px' : '1400px',
          margin: '0 auto',
          padding: '0 2rem',
          marginBottom: '2rem'
        }}>
          {/* Tab Content */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: activeTab === 'orchestrator'
              ? '1fr'
              : 'minmax(350px, 1fr) minmax(350px, 1.2fr)',
            gap: '2rem',
            alignItems: 'start'
          }}>
            {/* Robot Controller / Orchestrator */}
            {activeTab === 'orchestrator' ? (
              <OrchestratorChat />
            ) : (
              <>
                {/* Left Column - Robot Controller */}
                <div>
                  {activeTab === 'dog1' && <DogController dogId="dog1" dogName="Unitree Go1 #1" apiPort={8000} />}
                  {activeTab === 'dog2' && <DogController dogId="dog2" dogName="Unitree Go1 #2" apiPort={8001} />}
                  {activeTab === 'dog3' && <DogController dogId="dog3" dogName="Unitree Go1 #3" apiPort={8002} />}
                  {activeTab === 'drone' && <DroneController apiPort={8003} />}
                </div>

                {/* Middle Column - WiFi Map */}
                <div style={{
                  background: 'var(--glass-bg)',
                  border: 'var(--glass-border)',
                  borderRadius: '1rem',
                  overflow: 'hidden',
                  boxShadow: 'var(--shadow-md)',
                  backdropFilter: 'blur(8px)'
                }}>
                  <WiFiCoverageMap
                    dronePosition={droneStatus?.position as [number, number, number] | undefined}
                    dogPositions={Object.values(dogs)
                      .filter((dog): dog is NonNullable<typeof dog> & { current_position: { x: number; y: number } } => 
                        dog?.current_position !== undefined
                      )
                      .map(dog => dog.current_position)}
                    onSuggestedPositionClick={handleSuggestedPosition}
                  />
                </div>
              </>
            )}
          </div>
        </div>

        {/* Footer */}
        <footer style={{
          textAlign: 'center',
          padding: '2rem',
          borderTop: '1px solid var(--border-color)',
          color: 'var(--text-muted)',
          fontSize: '0.7rem',
          letterSpacing: '0.05em',
          marginTop: '2rem',
          background: 'rgba(255, 255, 255, 0.3)'
        }}>
          <p style={{ margin: 0 }}>UNITREE GO1 • SKYDIO X2 • WIFI ANALYSIS • MUJOCO SIMULATION</p>
        </footer>
      </div>
    </main>
  )
}

export default App
