"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Slider } from "@/components/ui/slider"
import { Play, Pause, RotateCcw, Settings, Car, Timer, Brain, BarChart3, Volume2, VolumeX } from "lucide-react"
import TrafficIntersection from "./traffic-intersection"
import TrafficAnalytics from "./traffic-analytics"

interface TrafficState {
  north: { count: number; timer: number; isGreen: boolean }
  south: { count: number; timer: number; isGreen: boolean }
  east: { count: number; timer: number; isGreen: boolean }
  west: { count: number; timer: number; isGreen: boolean }
}

interface SimulationStats {
  totalVehicles: number
  averageWaitTime: number
  throughput: number
  efficiency: number
}

export default function TrafficSimulation() {
  const [isRunning, setIsRunning] = useState(false)
  const [vehicleDensity, setVehicleDensity] = useState([50])
  const [aiMode, setAiMode] = useState(true)
  const [currentPhase, setCurrentPhase] = useState(0) // 0: N-S, 1: E-W
  const [phaseTimer, setPhaseTimer] = useState(15)
  const [voiceEnabled, setVoiceEnabled] = useState(false)
  const [lastNarration, setLastNarration] = useState("")
  const speechSynthRef = useRef<SpeechSynthesis | null>(null)
  const [trafficState, setTrafficState] = useState<TrafficState>({
    north: { count: 0, timer: 15, isGreen: true },
    south: { count: 0, timer: 15, isGreen: true },
    east: { count: 0, timer: 0, isGreen: false },
    west: { count: 0, timer: 0, isGreen: false },
  })
  const [stats, setStats] = useState<SimulationStats>({
    totalVehicles: 0,
    averageWaitTime: 0,
    throughput: 0,
    efficiency: 85,
  })

  const calculateOptimalTiming = useCallback(
    (state: TrafficState) => {
      const directions = ["north", "south", "east", "west"] as const
      const totalVehicles = directions.reduce((sum, dir) => sum + state[dir].count, 0)

      if (totalVehicles === 0) return state

      // Calculate priority based on vehicle count and wait time
      const priorities = directions.map((dir) => ({
        direction: dir,
        priority: state[dir].count * 1.5 + (state[dir].isGreen ? 0 : state[dir].timer * 0.1),
      }))

      priorities.sort((a, b) => b.priority - a.priority)

      // Determine which directions should be green
      const newState = { ...state }
      const highestPriority = priorities[0]

      if (currentPhase === 0) {
        // N-S currently green
        const nsTotal = state.north.count + state.south.count
        const ewTotal = state.east.count + state.west.count

        if (ewTotal > nsTotal * 1.3 && phaseTimer <= 5) {
          // Switch to E-W
          setCurrentPhase(1)
          setPhaseTimer(Math.min(45, Math.max(15, ewTotal * 2)))
        }
      } else {
        // E-W currently green
        const nsTotal = state.north.count + state.south.count
        const ewTotal = state.east.count + state.west.count

        if (nsTotal > ewTotal * 1.3 && phaseTimer <= 5) {
          // Switch to N-S
          setCurrentPhase(0)
          setPhaseTimer(Math.min(45, Math.max(15, nsTotal * 2)))
        }
      }

      return newState
    },
    [currentPhase, phaseTimer],
  )

  const generateVehicles = useCallback(() => {
    const density = vehicleDensity[0] / 100
    const baseRate = 0.3

    setTrafficState((prev) => ({
      north: {
        ...prev.north,
        count: Math.max(
          0,
          prev.north.count +
            (Math.random() < density * baseRate ? 1 : 0) -
            (prev.north.isGreen && prev.north.count > 0 ? (Math.random() < 0.4 ? 1 : 0) : 0),
        ),
      },
      south: {
        ...prev.south,
        count: Math.max(
          0,
          prev.south.count +
            (Math.random() < density * baseRate ? 1 : 0) -
            (prev.south.isGreen && prev.south.count > 0 ? (Math.random() < 0.4 ? 1 : 0) : 0),
        ),
      },
      east: {
        ...prev.east,
        count: Math.max(
          0,
          prev.east.count +
            (Math.random() < density * baseRate ? 1 : 0) -
            (prev.east.isGreen && prev.east.count > 0 ? (Math.random() < 0.4 ? 1 : 0) : 0),
        ),
      },
      west: {
        ...prev.west,
        count: Math.max(
          0,
          prev.west.count +
            (Math.random() < density * baseRate ? 1 : 0) -
            (prev.west.isGreen && prev.west.count > 0 ? (Math.random() < 0.4 ? 1 : 0) : 0),
        ),
      },
    }))
  }, [vehicleDensity])

  const speakNarration = useCallback(
    (text: string) => {
      if (!voiceEnabled || !speechSynthRef.current || text === lastNarration) return

      // Cancel any ongoing speech
      speechSynthRef.current.cancel()

      const utterance = new SpeechSynthesisUtterance(text)
      utterance.rate = 1.1
      utterance.pitch = 1
      utterance.volume = 0.8

      speechSynthRef.current.speak(utterance)
      setLastNarration(text)
    },
    [voiceEnabled, lastNarration],
  )

  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      speechSynthRef.current = window.speechSynthesis
    }
  }, [])

  useEffect(() => {
    if (!isRunning) return

    const interval = setInterval(() => {
      generateVehicles()

      setPhaseTimer((prev) => {
        if (prev <= 1) {
          const newPhase = currentPhase === 0 ? 1 : 0
          setCurrentPhase(newPhase)

          if (voiceEnabled) {
            const direction = newPhase === 0 ? "North-South" : "East-West"
            speakNarration(`Traffic lights switching to ${direction} green phase`)
          }

          return 15
        }
        return prev - 1
      })

      setTrafficState((prev) => {
        let newState = { ...prev }

        if (aiMode) {
          newState = calculateOptimalTiming(newState)
        }

        if (currentPhase === 0) {
          // N-S Green
          newState.north.isGreen = true
          newState.south.isGreen = true
          newState.east.isGreen = false
          newState.west.isGreen = false
          newState.north.timer = phaseTimer
          newState.south.timer = phaseTimer
          newState.east.timer = 0
          newState.west.timer = 0
        } else {
          // E-W Green
          newState.north.isGreen = false
          newState.south.isGreen = false
          newState.east.isGreen = true
          newState.west.isGreen = true
          newState.north.timer = 0
          newState.south.timer = 0
          newState.east.timer = phaseTimer
          newState.west.timer = phaseTimer
        }

        if (voiceEnabled) {
          const totalVehicles = newState.north.count + newState.south.count + newState.east.count + newState.west.count
          if (totalVehicles > 15 && Math.random() < 0.1) {
            speakNarration(
              `High traffic detected with ${totalVehicles} vehicles waiting. ${aiMode ? "AI is optimizing signal timing" : "Using fixed timing mode"}`,
            )
          }
        }

        return newState
      })

      setStats((prev) => ({
        ...prev,
        totalVehicles: prev.totalVehicles + Math.floor(Math.random() * 3),
        throughput: Math.floor(Math.random() * 20) + 40,
        efficiency: aiMode
          ? Math.min(95, prev.efficiency + Math.random() * 2 - 1)
          : Math.max(60, prev.efficiency + Math.random() * 4 - 2),
        averageWaitTime: aiMode
          ? Math.max(15, prev.averageWaitTime + Math.random() * 4 - 2)
          : Math.min(45, prev.averageWaitTime + Math.random() * 6 - 3),
      }))
    }, 1000)

    return () => clearInterval(interval)
  }, [
    isRunning,
    generateVehicles,
    calculateOptimalTiming,
    aiMode,
    currentPhase,
    phaseTimer,
    voiceEnabled,
    speakNarration,
  ])

  const toggleAiMode = () => {
    const newAiMode = !aiMode
    setAiMode(newAiMode)
    if (voiceEnabled) {
      speakNarration(newAiMode ? "AI optimization mode activated" : "Switched to fixed timing mode")
    }
  }

  const toggleSimulation = () => {
    const newRunning = !isRunning
    setIsRunning(newRunning)
    if (voiceEnabled) {
      speakNarration(newRunning ? "Traffic simulation started" : "Traffic simulation paused")
    }
  }

  const resetSimulation = () => {
    setIsRunning(false)
    setCurrentPhase(0)
    setPhaseTimer(15)
    setTrafficState({
      north: { count: 0, timer: 15, isGreen: true },
      south: { count: 0, timer: 15, isGreen: true },
      east: { count: 0, timer: 0, isGreen: false },
      west: { count: 0, timer: 0, isGreen: false },
    })
    setStats({
      totalVehicles: 0,
      averageWaitTime: 0,
      throughput: 0,
      efficiency: 85,
    })
    if (voiceEnabled) {
      speakNarration("Traffic simulation reset to initial state")
    }
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold text-foreground">AI-Powered Traffic Management System</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Experience intelligent traffic optimization in real-time. Watch as AI algorithms adapt signal timing based
            on vehicle density and traffic patterns.
          </p>
        </div>

        {/* Control Panel */}
        <Card className="bg-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Simulation Controls
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-center gap-4">
              <Button
                onClick={toggleSimulation}
                variant={isRunning ? "destructive" : "default"}
                className="flex items-center gap-2"
              >
                {isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {isRunning ? "Pause" : "Start"} Simulation
              </Button>

              <Button onClick={resetSimulation} variant="outline" className="flex items-center gap-2 bg-transparent">
                <RotateCcw className="h-4 w-4" />
                Reset
              </Button>

              <div className="flex items-center gap-2">
                <Button
                  onClick={toggleAiMode}
                  variant={aiMode ? "default" : "outline"}
                  className="flex items-center gap-2"
                >
                  <Brain className="h-4 w-4" />
                  AI Mode: {aiMode ? "ON" : "OFF"}
                </Button>
                <Badge variant={aiMode ? "default" : "secondary"}>{aiMode ? "Adaptive Timing" : "Fixed Timing"}</Badge>
              </div>

              <Button
                onClick={() => setVoiceEnabled(!voiceEnabled)}
                variant={voiceEnabled ? "default" : "outline"}
                className="flex items-center gap-2"
              >
                {voiceEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                Voice: {voiceEnabled ? "ON" : "OFF"}
              </Button>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium flex items-center gap-2">
                <Car className="h-4 w-4" />
                Vehicle Density: {vehicleDensity[0]}%
              </label>
              <Slider
                value={vehicleDensity}
                onValueChange={setVehicleDensity}
                max={100}
                min={10}
                step={10}
                className="w-full max-w-md"
              />
            </div>
          </CardContent>
        </Card>

        {/* AI vs Fixed Timing Comparison */}
        <Card className="bg-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              AI vs Fixed Timing Comparison
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Brain className="h-5 w-5 text-green-500" />
                  <h3 className="font-semibold text-green-500">AI Mode (Adaptive)</h3>
                  {aiMode && (
                    <Badge variant="default" className="text-xs">
                      ACTIVE
                    </Badge>
                  )}
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Efficiency</span>
                    <div className="flex items-center gap-2">
                      <div className="w-20 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-green-500 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${stats.efficiency}%` }}
                        />
                      </div>
                      <span className="text-sm font-mono">{stats.efficiency}%</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Avg Wait Time</span>
                    <span className="text-sm font-mono text-green-600">{stats.averageWaitTime}s</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Throughput</span>
                    <span className="text-sm font-mono text-green-600">{stats.throughput} veh/min</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Timer className="h-5 w-5 text-orange-500" />
                  <h3 className="font-semibold text-orange-500">Fixed Timing</h3>
                  {!aiMode && (
                    <Badge variant="secondary" className="text-xs">
                      ACTIVE
                    </Badge>
                  )}
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Efficiency</span>
                    <div className="flex items-center gap-2">
                      <div className="w-20 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-orange-500 h-2 rounded-full transition-all duration-300"
                          style={{ width: `65%` }}
                        />
                      </div>
                      <span className="text-sm font-mono">65%</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Avg Wait Time</span>
                    <span className="text-sm font-mono text-orange-600">35s</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Throughput</span>
                    <span className="text-sm font-mono text-orange-600">35 veh/min</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Traffic Intersection */}
          <div className="lg:col-span-2">
            <Card className="bg-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Timer className="h-5 w-5" />
                  4-Way Intersection
                  <Badge variant="outline" className="ml-auto">
                    Phase: {currentPhase === 0 ? "North-South" : "East-West"}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <TrafficIntersection
                  trafficState={trafficState}
                  isRunning={isRunning}
                  vehicleDensity={vehicleDensity[0]}
                />
              </CardContent>
            </Card>
          </div>

          {/* Analytics Panel */}
          <div className="space-y-6">
            <Card className="bg-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Real-time Analytics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <TrafficAnalytics stats={stats} trafficState={trafficState} aiMode={aiMode} />
              </CardContent>
            </Card>

            {/* System Status */}
            <Card className="bg-card">
              <CardHeader>
                <CardTitle>System Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Simulation</span>
                  <Badge variant={isRunning ? "default" : "secondary"}>{isRunning ? "Running" : "Stopped"}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">AI Optimization</span>
                  <Badge variant={aiMode ? "default" : "outline"}>{aiMode ? "Active" : "Disabled"}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Current Phase</span>
                  <Badge variant="outline">{currentPhase === 0 ? "N-S Green" : "E-W Green"}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Phase Timer</span>
                  <Badge variant="secondary">{phaseTimer}s</Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
