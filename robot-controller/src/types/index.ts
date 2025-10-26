export interface Position2D {
  x: number
  y: number
}

export interface DogStatus {
  current_position: Position2D
  target_position: Position2D
  distance_to_target: number
  at_target: boolean
  is_moving: boolean
}

export interface DroneStatus {
  position: [number, number, number]
  velocity: [number, number, number]
  target: [number, number, number]
  at_target: boolean
}
