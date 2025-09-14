"use client"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, Clock, Car, Zap, AlertTriangle, CheckCircle } from "lucide-react"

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

interface TrafficAnalyticsProps {
  stats: SimulationStats
  trafficState: TrafficState
  aiMode: boolean
}

export default function TrafficAnalytics({ stats, trafficState, aiMode }: TrafficAnalyticsProps) {
  const totalQueuedVehicles =
    trafficState.north.count + trafficState.south.count + trafficState.east.count + trafficState.west.count

  const getEfficiencyColor = (efficiency: number) => {
    if (efficiency >= 85) return "text-green-600"
    if (efficiency >= 70) return "text-yellow-600"
    return "text-red-600"
  }

  const getEfficiencyIcon = (efficiency: number) => {
    if (efficiency >= 85) return <CheckCircle className="h-4 w-4 text-green-600" />
    if (efficiency >= 70) return <AlertTriangle className="h-4 w-4 text-yellow-600" />
    return <AlertTriangle className="h-4 w-4 text-red-600" />
  }

  return (
    <div className="space-y-4">
      {/* Key Metrics */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-muted/50 rounded-lg p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Car className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">Total Vehicles</span>
            </div>
            <span className="text-lg font-bold text-primary">{stats.totalVehicles}</span>
          </div>
        </div>

        <div className="bg-muted/50 rounded-lg p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4 text-orange-500" />
              <span className="text-sm font-medium">Avg Wait</span>
            </div>
            <span className="text-lg font-bold text-orange-500">{stats.averageWaitTime.toFixed(1)}s</span>
          </div>
        </div>

        <div className="bg-muted/50 rounded-lg p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-4 w-4 text-green-600" />
              <span className="text-sm font-medium">Throughput</span>
            </div>
            <span className="text-lg font-bold text-green-600">{stats.throughput}/min</span>
          </div>
        </div>

        <div className="bg-muted/50 rounded-lg p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Zap className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-medium">Queued</span>
            </div>
            <span className="text-lg font-bold text-blue-600">{totalQueuedVehicles}</span>
          </div>
        </div>
      </div>

      {/* System Efficiency */}
      <div className="bg-muted/50 rounded-lg p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2">
            {getEfficiencyIcon(stats.efficiency)}
            <span className="text-sm font-medium">System Efficiency</span>
          </div>
          <span className={`text-lg font-bold ${getEfficiencyColor(stats.efficiency)}`}>
            {stats.efficiency.toFixed(1)}%
          </span>
        </div>
        <Progress value={stats.efficiency} className="h-2" />
        <div className="mt-2 text-xs text-muted-foreground">
          {aiMode ? "AI optimization active" : "Fixed timing mode"}
        </div>
      </div>

      {/* Direction Analysis */}
      <div className="space-y-3">
        <h4 className="text-sm font-semibold">Direction Analysis</h4>
        {Object.entries(trafficState).map(([direction, state]) => (
          <div key={direction} className="bg-muted/30 rounded-lg p-3">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium capitalize">{direction}</span>
                <Badge variant={state.isGreen ? "default" : "secondary"} className="text-xs">
                  {state.isGreen ? "Green" : "Red"}
                </Badge>
              </div>
              <span className="text-sm font-bold">{state.count} vehicles</span>
            </div>

            <div className="flex items-center space-x-2">
              <Progress value={Math.min((state.count / 10) * 100, 100)} className="flex-1 h-1" />
              <span className="text-xs text-muted-foreground">
                {state.isGreen ? `${state.timer}s left` : "Waiting"}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* AI Insights */}
      {aiMode && (
        <div className="bg-primary/10 border border-primary/20 rounded-lg p-3">
          <h4 className="text-sm font-semibold text-foreground mb-2">AI Insights</h4>
          <div className="space-y-1 text-xs text-muted-foreground">
            <div>• Adaptive timing based on vehicle density</div>
            <div>• Optimizing for minimal wait times</div>
            <div>• Real-time traffic pattern analysis</div>
            {stats.efficiency > 90 && <div className="text-green-600">• Peak efficiency achieved!</div>}
            {totalQueuedVehicles > 15 && <div className="text-orange-600">• High congestion detected</div>}
          </div>
        </div>
      )}
    </div>
  )
}
