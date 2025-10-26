import { create } from 'zustand'
import type { DogStatus, DroneStatus } from '../types'

interface RobotStore {
  dogs: { [key: string]: DogStatus | null }
  droneStatus: DroneStatus | null
  dogsOnline: { [key: string]: boolean }
  droneOnline: boolean
  setDogStatus: (dogId: string, status: DogStatus | null) => void
  setDroneStatus: (status: DroneStatus | null) => void
  setDogOnline: (dogId: string, online: boolean) => void
  setDroneOnline: (online: boolean) => void
}

export const useRobotStore = create<RobotStore>((set) => ({
  dogs: {
    'dog1': null,
    'dog2': null,
    'dog3': null
  },
  droneStatus: null,
  dogsOnline: {
    'dog1': false,
    'dog2': false,
    'dog3': false
  },
  droneOnline: false,
  setDogStatus: (dogId, status) => set((state) => ({
    dogs: { ...state.dogs, [dogId]: status }
  })),
  setDroneStatus: (status) => set({ droneStatus: status }),
  setDogOnline: (dogId, online) => set((state) => ({
    dogsOnline: { ...state.dogsOnline, [dogId]: online }
  })),
  setDroneOnline: (online) => set({ droneOnline: online }),
}))
