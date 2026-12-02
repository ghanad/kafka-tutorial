import { create } from 'zustand'

interface AuthGateState {
  open: boolean
  reason: string
  requestLogin: (reason?: string) => void
  close: () => void
}

export const useAuthGate = create<AuthGateState>((set) => ({
  open: false,
  reason: '',
  requestLogin: (reason = '') => set({ open: true, reason }),
  close: () => set({ open: false }),
}))
