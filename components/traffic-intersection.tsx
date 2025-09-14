"use client"

import { useState, useEffect } from "react"
import { cn } from "@/lib/utils"

interface TrafficState {
  north: { count: number; timer: number; isGreen: boolean }
  south: { count: number; timer: number; isGreen: boolean }
  east: { count: number; timer: number; isGreen: boolean }
  west: { count: number; timer: number; isGreen: boolean }
}

interface Vehicle {
  id: string
  direction: "north" | "south" | "east" | "west"
  position: number
  type: "car" | "truck" | "bus"
}

interface TrafficIntersectionProps {
  trafficState: TrafficState
  isRunning: boolean
  vehicleDensity: number
}

export default function TrafficIntersection({ trafficState, isRunning, vehicleDensity }: TrafficIntersectionProps) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([])

  // Generate vehicles based on traffic state
  useEffect(() => {
    if (!isRunning) return

    const interval = setInterval(() => {
      setVehicles((prev) => {
        let newVehicles = [...prev]

        // Add new vehicles based on traffic state counts
        const directions: Array<keyof TrafficState> = ["north", "south", "east", "west"]

        directions.forEach((direction) => {
          const count = trafficState[direction].count
          if (count > 0 && Math.random() < 0.3) {
            const vehicleTypes = ["car", "car", "car", "truck", "bus"] // More cars than trucks/buses
            newVehicles.push({
              id: `${direction}-${Date.now()}-${Math.random()}`,
              direction,
              position: 0,
              type: vehicleTypes[Math.floor(Math.random() * vehicleTypes.length)] as "car" | "truck" | "bus",
            })
          }
        })

        // Update vehicle positions and remove completed ones
        newVehicles = newVehicles
          .map((vehicle) => ({
            ...vehicle,
            position: vehicle.position + (trafficState[vehicle.direction].isGreen ? 2.5 : 0.625),
          }))
          .filter((vehicle) => vehicle.position < 100)

        // Limit total vehicles for performance
        return newVehicles.slice(-20)
      })
    }, 500)

    return () => clearInterval(interval)
  }, [isRunning, trafficState])

  const TrafficLight = ({ direction, state }: { direction: string; state: { isGreen: boolean; timer: number } }) => (
    <div className="flex flex-col items-center space-y-1">
      <div className="bg-gray-800 rounded-lg p-2 flex flex-col space-y-1">
        <div
          className={cn(
            "w-3 h-3 rounded-full transition-all duration-300",
            !state.isGreen ? "bg-red-500 shadow-lg shadow-red-500/50 brightness-125" : "bg-red-200",
          )}
        />
        <div
          className={cn(
            "w-3 h-3 rounded-full transition-all duration-300",
            state.timer <= 3 && state.isGreen
              ? "bg-yellow-500 shadow-lg shadow-yellow-500/50 brightness-125"
              : "bg-yellow-200",
          )}
        />
        <div
          className={cn(
            "w-3 h-3 rounded-full transition-all duration-300",
            state.isGreen ? "bg-green-500 shadow-lg shadow-green-500/50 brightness-125" : "bg-green-200",
          )}
        />
      </div>
      <div className="text-xs font-mono bg-black text-white px-2 py-1 rounded">{state.timer}s</div>
      <div className="text-xs text-black font-medium">{direction}</div>
    </div>
  )

  const VehicleIcon = ({ type, direction }: { type: "car" | "truck" | "bus"; direction: string }) => {
    const colors = {
      car: "bg-blue-500",
      truck: "bg-orange-500",
      bus: "bg-green-600",
    }

    const sizes = {
      car: "w-4 h-2",
      truck: "w-5 h-3",
      bus: "w-6 h-3",
    }

    return (
      <div
        className={cn(
          "rounded-sm",
          colors[type],
          sizes[type],
          direction === "north" || direction === "south" ? "rotate-90" : "",
        )}
      />
    )
  }

  const DescriptionText = () => (
    <div className="mb-6 text-center bg-white/90 backdrop-blur-sm rounded-lg p-4 shadow-md border">
      <h3 className="text-lg font-semibold text-gray-800 mb-2">AI-Powered Traffic Management System</h3>
      <p className="text-sm text-gray-600">
        Watch as the AI system analyzes vehicle density at each direction and optimizes traffic light timing to reduce
        wait times and improve flow. Vehicles move in proper lanes to prevent collisions, with the system adapting in
        real-time to traffic conditions.
      </p>
    </div>
  )

  return (
    <div className="relative w-full max-w-2xl mx-auto">
      <DescriptionText />

      {/* Intersection Layout */}
      <div className="relative bg-green-50 rounded-lg p-8" style={{ aspectRatio: "1" }}>
        {/* Roads */}
        <div className="absolute inset-0 flex items-center justify-center">
          {/* Horizontal Road */}
          <div className="absolute w-full h-24 bg-gray-600 flex items-center justify-center">
            <div className="w-full h-1 bg-yellow-400 opacity-60" />
          </div>

          {/* Vertical Road */}
          <div className="absolute h-full w-24 bg-gray-600 flex items-center justify-center">
            <div className="h-full w-1 bg-yellow-400 opacity-60" />
          </div>

          {/* Intersection Center */}
          <div className="absolute w-24 h-24 bg-gray-700 border-4 border-yellow-400 border-dashed opacity-30" />
        </div>

        {/* Traffic Lights */}
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2">
          <TrafficLight direction="North" state={trafficState.north} />
        </div>
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
          <TrafficLight direction="South" state={trafficState.south} />
        </div>
        <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
          <TrafficLight direction="West" state={trafficState.west} />
        </div>
        <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
          <TrafficLight direction="East" state={trafficState.east} />
        </div>

        {/* Vehicle Queue Indicators */}
        <div className="absolute top-12 left-1/2 transform -translate-x-1/2 flex flex-col items-center space-y-2">
          <div className="text-sm font-bold bg-white/90 px-3 py-1 rounded-full shadow-md border">
            Queue: {trafficState.north.count}
          </div>
          <div className="flex flex-col space-y-1">
            {Array.from({ length: Math.min(trafficState.north.count, 5) }).map((_, i) => (
              <div key={i} className="w-4 h-2 bg-blue-500 rounded-sm shadow-sm" />
            ))}
          </div>
        </div>

        <div className="absolute bottom-12 left-1/2 transform -translate-x-1/2 flex flex-col items-center space-y-2">
          <div className="flex flex-col space-y-1">
            {Array.from({ length: Math.min(trafficState.south.count, 5) }).map((_, i) => (
              <div key={i} className="w-4 h-2 bg-blue-500 rounded-sm shadow-sm" />
            ))}
          </div>
          <div className="text-sm font-bold bg-white/90 px-3 py-1 rounded-full shadow-md border">
            Queue: {trafficState.south.count}
          </div>
        </div>

        <div className="absolute left-12 top-1/2 transform -translate-y-1/2 flex items-center space-x-2">
          <div className="text-sm font-bold bg-white/90 px-3 py-1 rounded-full shadow-md border transform -rotate-90 whitespace-nowrap">
            Queue: {trafficState.west.count}
          </div>
          <div className="flex space-x-1">
            {Array.from({ length: Math.min(trafficState.west.count, 5) }).map((_, i) => (
              <div key={i} className="w-2 h-4 bg-blue-500 rounded-sm shadow-sm" />
            ))}
          </div>
        </div>

        <div className="absolute right-12 top-1/2 transform -translate-y-1/2 flex items-center space-x-2">
          <div className="flex space-x-1">
            {Array.from({ length: Math.min(trafficState.east.count, 5) }).map((_, i) => (
              <div key={i} className="w-2 h-4 bg-blue-500 rounded-sm shadow-sm" />
            ))}
          </div>
          <div className="text-sm font-bold bg-white/90 px-3 py-1 rounded-full shadow-md border">
            Queue: {trafficState.east.count}
          </div>
        </div>

        {/* Moving Vehicles */}
        {vehicles.map((vehicle) => {
          let style = {}

          switch (vehicle.direction) {
            case "north":
              style = {
                bottom: `${vehicle.position}%`,
                left: "45%", // Right lane for northbound traffic
                transform: "translateX(-50%)",
              }
              break
            case "south":
              style = {
                top: `${vehicle.position}%`,
                left: "55%", // Left lane for southbound traffic
                transform: "translateX(-50%)",
              }
              break
            case "east":
              style = {
                left: `${vehicle.position}%`,
                top: "45%", // Bottom lane for eastbound traffic
                transform: "translateY(-50%)",
              }
              break
            case "west":
              style = {
                right: `${vehicle.position}%`,
                top: "55%", // Top lane for westbound traffic
                transform: "translateY(-50%)",
              }
              break
          }

          return (
            <div key={vehicle.id} className="absolute transition-all duration-500 ease-linear" style={style}>
              <VehicleIcon type={vehicle.type} direction={vehicle.direction} />
            </div>
          )
        })}
      </div>

      {/* Legend */}
      <div className="mt-4 flex justify-center space-x-6 text-sm">
        <div className="flex items-center space-x-2">
          <div className="w-4 h-2 bg-blue-500 rounded-sm" />
          <span>Cars</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-5 h-3 bg-orange-500 rounded-sm" />
          <span>Trucks</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-6 h-3 bg-green-600 rounded-sm" />
          <span>Buses</span>
        </div>
      </div>
    </div>
  )
}
