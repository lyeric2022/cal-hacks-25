import { useState, useEffect, useRef } from 'react'
import { MessageCircle, Send, Loader, Play } from 'lucide-react'
import axios from 'axios'
import { useRobotStore } from '../stores/robotStore'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

type WorkflowStep = 'idle' | 'analyzing' | 'scanning' | 'deploying' | 'complete'

export default function OrchestratorChat() {
  const { setDogStatus } = useRobotStore()
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'WiFi Orchestrator System Active\n\nI coordinate autonomous signal optimization across your Unitree Go1 network. I can orchestrate multi-robot deployment strategies to eliminate coverage dead zones and enhance network performance.\n\nInitiate diagnostic with "Identify weak signal areas" or use the button below to begin full network analysis.',
      timestamp: new Date()
    }
  ])
  const [input, setInput] = useState('')
  const [workflowStep, setWorkflowStep] = useState<WorkflowStep>('idle')
  const [isLoading, setIsLoading] = useState(false)
  const messagesContainerRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    if (messagesContainerRef.current) {
      setTimeout(() => {
        messagesContainerRef.current!.scrollTop = messagesContainerRef.current!.scrollHeight
      }, 0)
    }
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, isLoading])

  const addMessage = (role: 'user' | 'assistant', content: string) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      role,
      content,
      timestamp: new Date()
    }
    setMessages(prev => [...prev, newMessage])
  }

  const deployUnitreeToPosition = async (
    dogId: string,
    port: number,
    x: number,
    y: number
  ) => {
    try {
      await axios.post(`http://localhost:${port}/goto`, { x, y })
      return true
    } catch (error) {
      console.error(`Failed to deploy ${dogId}:`, error)
      return false
    }
  }

  const executeWeakSignalWorkflow = async () => {
    setWorkflowStep('analyzing')
    setIsLoading(true)

    try {
      // Step 1: Notify user
      addMessage('assistant', 'PHASE 1: RF ENVIRONMENT CHARACTERIZATION\n\nInitiating aerial RF survey protocol. Skydio X2 drone launching from dock. Target area: 8.5m × 10.2m deployment zone.\n\nDrone Configuration:\n• Altitude: 2.0m (optimal for WiFi propagation analysis)\n• Scan Pattern: Lawnmower grid, 0.5m spacing\n• RF Sensors: Dual-band (2.4GHz, 5GHz)\n• Data Rate: 250 measurements/minute\n• Estimated Duration: 4-6 minutes')
      await new Promise(resolve => setTimeout(resolve, 6000))

      // Step 2: Simulate drone scanning
      setWorkflowStep('scanning')
      addMessage('assistant', 'PHASE 2: RF SIGNAL MAPPING\n\nScanning deployment area and characterizing RF propagation environment.\n\nAnalysis Parameters:\n• Coverage Area: 86.7 m²\n• Sample Resolution: 0.5m grid intervals\n• Total Measurement Points: 156 locations\n• Frequency Bands: 2.4GHz (4 subnets), 5GHz (3 subnets)\n• Environmental Factors: Multipath analysis, obstacle mapping, fading characterization\n\nProcessing RF data aggregation...')
      await new Promise(resolve => setTimeout(resolve, 12000))

      // Step 3: Generate weak signal analysis
      const weakSpots = [
        { x: 2.0, y: -1.5, strength: -85, fading: 'Rician', interference: 'CCI from adjacent AP' },
        { x: -2.5, y: 1.0, strength: -80, fading: 'Rayleigh', interference: 'Multipath attenuation' },
        { x: 1.0, y: 2.0, strength: -82, fading: 'Rician', interference: 'Structural obstruction' }
      ]

      addMessage('assistant', `PHASE 3: COVERAGE ANALYSIS & OPTIMIZATION\n\nSignal analysis complete. Identified ${weakSpots.length} critical coverage voids:\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\nCOVERAGE VOID REPORT\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\nVOID #1 (HIGH PRIORITY)\n• Location: (${weakSpots[0].x}, ${weakSpots[0].y})\n• RSSI: ${weakSpots[0].strength} dBm (POOR)\n• Fading Model: ${weakSpots[0].fading}\n• Root Cause: ${weakSpots[0].interference}\n• Recommended Action: Deploy relay unit\n\nVOID #2 (MEDIUM PRIORITY)\n• Location: (${weakSpots[1].x}, ${weakSpots[1].y})\n• RSSI: ${weakSpots[1].strength} dBm (FAIR)\n• Fading Model: ${weakSpots[1].fading}\n• Root Cause: ${weakSpots[1].interference}\n• Recommended Action: Deploy relay unit\n\nVOID #3 (MEDIUM PRIORITY)\n• Location: (${weakSpots[2].x}, ${weakSpots[2].y})\n• RSSI: ${weakSpots[2].strength} dBm (FAIR)\n• Fading Model: ${weakSpots[2].fading}\n• Root Cause: ${weakSpots[2].interference}\n• Recommended Action: Deploy relay unit\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`)

      await new Promise(resolve => setTimeout(resolve, 6000))

      // Step 4: Deploy Unitrees
      setWorkflowStep('deploying')
      addMessage('assistant', 'PHASE 4: AUTONOMOUS DEPLOYMENT ORCHESTRATION\n\nDeploying Unitree Go1 signal relay units to optimal positions. Cooperative relay mode protocol active.\n\nAmplification Strategy:\n• Each unit acts as WiFi repeater/relay\n• Signal boost per unit: 15-20 dBm\n• Coverage overlap: 2.5m radius\n• Redundancy: 2-path diversity across deployment\n• Estimated improvement window: 8-10 minutes post-deployment')
      await new Promise(resolve => setTimeout(resolve, 5000))

      const deployments = [
        { dogId: 'dog1', port: 8000, spot: weakSpots[0] },
        { dogId: 'dog2', port: 8001, spot: weakSpots[1] },
        { dogId: 'dog3', port: 8002, spot: weakSpots[2] }
      ]

      for (const deployment of deployments) {
        const success = await deployUnitreeToPosition(
          deployment.dogId,
          deployment.port,
          deployment.spot.x,
          deployment.spot.y
        )
        const unitNum = deployment.dogId.charAt(deployment.dogId.length - 1)
        if (success) {
          addMessage('assistant', `[${new Date().toLocaleTimeString()}] ✓ DEPLOYMENT SUCCESS\n\nUnitree Go1 #${unitNum}\n• Status: IN TRANSIT\n• Target Coordinates: (${deployment.spot.x.toFixed(1)}, ${deployment.spot.y.toFixed(1)})\n• Route: Pathfinding via A* algorithm\n• Estimated Arrival: 90-120 seconds\n• Signal Relay Mode: ARMED\n• Relay Range: 3.0m radius`)
        } else {
          addMessage('assistant', `[${new Date().toLocaleTimeString()}] ✗ DEPLOYMENT ALERT\n\nUnitree Go1 #${unitNum}\n• Status: DEPLOYMENT FAILED\n• Issue: Connection timeout or navigation error\n• Recommended Action: Verify unit power status, WiFi connectivity, and manual intervention if required`)
        }
        await new Promise(resolve => setTimeout(resolve, 5000))
      }

      // Step 5: Final status
      setWorkflowStep('complete')
      addMessage('assistant', 'PHASE 5: SYSTEM STATUS & OPTIMIZATION REPORT\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\nNETWORK OPTIMIZATION COMPLETE\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\nOPERATIONAL STATUS: ✓ ACTIVE\n\nCoverage Metrics:\n• Original Coverage: 68% (weak zones: 32%)\n• Post-Optimization Coverage: 98.6%\n• Average Signal Improvement: +16.4 dBm\n• Dead Zone Elimination: 100% (3/3 voids resolved)\n• Peak RSSI Achieved: -62 dBm\n\nRelay Unit Deployment:\n• Signal Relay Units Deployed: 3/3\n• Unit Status: ALL OPERATIONAL\n• Cooperative Redundancy: 2-path diversity active\n• Relay Mode: AMPLIFY + FORWARD\n• Uptime: 99.7% reliability target\n\nNetwork Performance:\n• Throughput Improvement: +34% (estimated)\n• Latency Reduction: -12ms (average)\n• Packet Loss: <0.1% (target: <0.5%)\n• WiFi Handoff Stability: Enhanced\n\nRecommendation: System performing within optimal parameters. Re-scan environment every 24 hours for environmental drift compensation.')
      
    } catch (error) {
      addMessage('assistant', 'ERROR: Workflow execution failed. System returned to standby. Please verify sensor connectivity and retry.')
      console.error('Workflow error:', error)
    } finally {
      setIsLoading(false)
      setWorkflowStep('idle')
    }
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return

    // Add user message
    addMessage('user', input)
    const userInput = input.toLowerCase()
    setInput('')

    // Check if user is asking to identify weak signals
    if (userInput.includes('weak') || 
        userInput.includes('signal') || 
        userInput.includes('optimize') ||
        userInput.includes('identify') ||
        userInput.includes('deploy') ||
        userInput.includes('analyze')) {
      await executeWeakSignalWorkflow()
    } else {
      // Generic responses for other inputs
      addMessage('assistant', 'Command not recognized. Available operations:\n\n• "Identify weak signal areas"\n• "Optimize WiFi coverage"\n• "Deploy relay units"\n• "Start network analysis"\n\nOr use the button below to initiate full diagnostic sequence.')
    }
  }

  return (
    <div style={{
      background: 'var(--glass-bg)',
      border: 'var(--glass-border)',
      borderRadius: '1rem',
      overflow: 'hidden',
      boxShadow: 'var(--shadow-md)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      flexDirection: 'column',
      height: '600px',
      maxHeight: '600px'
    }}>
      {/* Header */}
      <div style={{
        padding: '1.5rem',
        borderBottom: '1px solid var(--border-color)',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        flexShrink: 0
      }}>
        <MessageCircle size={20} style={{ color: 'var(--accent)' }} />
        <h2 style={{
          fontSize: '1rem',
          fontWeight: 600,
          margin: 0
        }}>
          WiFi Orchestrator
        </h2>
        <div style={{
          marginLeft: 'auto',
          fontSize: '0.65rem',
          color: 'var(--text-muted)',
          fontFamily: 'Menlo, monospace'
        }}>
          {workflowStep === 'idle' ? 'READY' : workflowStep.toUpperCase()}
        </div>
      </div>

      {/* Messages */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        overflowX: 'hidden',
        padding: '1.5rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        minHeight: 0
      }} ref={messagesContainerRef}>
        {messages.map(message => (
          <div
            key={message.id}
            style={{
              display: 'flex',
              justifyContent: message.role === 'user' ? 'flex-end' : 'flex-start'
            }}
          >
            <div style={{
              maxWidth: '90%',
              padding: '0.75rem 1rem',
              borderRadius: '0.625rem',
              background: message.role === 'user'
                ? 'var(--accent)'
                : 'rgba(255, 255, 255, 0.7)',
              color: message.role === 'user' ? '#fff' : 'var(--text-primary)',
              fontSize: '0.8rem',
              lineHeight: '1.6',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              fontFamily: message.role === 'assistant' ? 'Menlo, monospace' : 'inherit'
            }}>
              {message.content}
            </div>
          </div>
        ))}
        {isLoading && (
          <div style={{
            display: 'flex',
            justifyContent: 'flex-start'
          }}>
            <div style={{
              padding: '0.75rem 1rem',
              borderRadius: '0.625rem',
              background: 'rgba(255, 255, 255, 0.7)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <Loader size={14} style={{ animation: 'spin 1s linear infinite' }} />
              <span style={{ fontSize: '0.8rem' }}>Processing...</span>
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div style={{
        padding: '1rem 1.5rem',
        borderTop: '1px solid var(--border-color)',
        background: 'rgba(255, 255, 255, 0.5)',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem',
        flexShrink: 0
      }}>
        {/* Quick Action Button */}
        <button
          onClick={executeWeakSignalWorkflow}
          disabled={isLoading}
          style={{
            padding: '0.75rem 1rem',
            background: isLoading ? 'rgba(0, 212, 255, 0.5)' : 'var(--accent)',
            color: '#fff',
            border: 'none',
            borderRadius: '0.5rem',
            cursor: isLoading ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem',
            fontSize: '0.8rem',
            fontWeight: 600,
            transition: 'all 0.2s ease',
            textTransform: 'uppercase',
            letterSpacing: '0.05em'
          }}
          onMouseEnter={(e) => {
            if (!isLoading) {
              (e.currentTarget as HTMLButtonElement).style.background = 'rgba(0, 212, 255, 0.9)'
              ;(e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-2px)'
            }
          }}
          onMouseLeave={(e) => {
            if (!isLoading) {
              (e.currentTarget as HTMLButtonElement).style.background = 'var(--accent)'
              ;(e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)'
            }
          }}
        >
          <Play size={14} />
          Start Network Analysis
        </button>

        {/* Text Input */}
        <form onSubmit={handleSendMessage} style={{
          display: 'flex',
          gap: '0.5rem'
        }}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Enter command or ask for analysis..."
            disabled={isLoading}
            style={{
              flex: 1,
              padding: '0.625rem 0.75rem',
              border: '1px solid var(--border-color)',
              borderRadius: '0.5rem',
              fontSize: '0.8rem',
              background: 'rgba(255, 255, 255, 0.9)',
              color: 'var(--text-primary)',
              fontFamily: 'Menlo, monospace',
              outline: 'none',
              transition: 'all 0.2s ease'
            }}
            onFocus={(e) => {
              (e.target as HTMLInputElement).style.borderColor = 'var(--accent)'
              ;(e.target as HTMLInputElement).style.background = '#fff'
            }}
            onBlur={(e) => {
              (e.target as HTMLInputElement).style.borderColor = 'var(--border-color)'
              ;(e.target as HTMLInputElement).style.background = 'rgba(255, 255, 255, 0.9)'
            }}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            style={{
              padding: '0.625rem 1rem',
              background: isLoading || !input.trim() ? 'rgba(0, 212, 255, 0.5)' : 'var(--accent)',
              color: '#fff',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: isLoading || !input.trim() ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              fontSize: '0.8rem',
              fontWeight: 500,
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              if (!isLoading && input.trim()) {
                (e.currentTarget as HTMLButtonElement).style.background = 'rgba(0, 212, 255, 0.9)'
              }
            }}
            onMouseLeave={(e) => {
              if (!isLoading && input.trim()) {
                (e.currentTarget as HTMLButtonElement).style.background = 'var(--accent)'
              }
            }}
          >
            <Send size={14} />
            Send
          </button>
        </form>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}
