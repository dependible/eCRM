import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AuthUser } from '@/types'

interface AppState {
  // Auth
  user: AuthUser | null
  setUser: (user: AuthUser | null) => void
  logout: () => void
  
  // UI State
  sidebarCollapsed: boolean
  toggleSidebar: () => void
  
  // Current selection
  selectedConvertId: string | null
  setSelectedConvertId: (id: string | null) => void
  
  // Filters
  stageFilter: string
  setStageFilter: (stage: string) => void
  
  sourceFilter: string
  setSourceFilter: (source: string) => void
  
  healthFilter: string
  setHealthFilter: (health: string) => void
  
  searchQuery: string
  setSearchQuery: (query: string) => void

  // Modal State
  convertDetailOpen: boolean
  setConvertDetailOpen: (open: boolean) => void
  
  convertFormOpen: boolean
  setConvertFormOpen: (open: boolean) => void
  
  bulkImportOpen: boolean
  setBulkImportOpen: (open: boolean) => void

  // Settings
  activeSettingsTab: string
  setActiveSettingsTab: (tab: string) => void

  // Health Configuration
  healthFactorWeights: {
    attendance: number
    communication: number
    classProgress: number
    fellowship: number
    milestones: number
    followUp: number
  }
  setHealthFactorWeights: (weights: AppState['healthFactorWeights']) => void
}

const DEFAULT_HEALTH_WEIGHTS = {
  attendance: 25,
  communication: 20,
  classProgress: 20,
  fellowship: 15,
  milestones: 10,
  followUp: 10
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      // Auth
      user: null,
      setUser: (user) => set({ user }),
      logout: () => set({ user: null }),
      
      // UI State
      sidebarCollapsed: false,
      toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      
      // Selection
      selectedConvertId: null,
      setSelectedConvertId: (id) => set({ selectedConvertId: id }),
      
      // Filters
      stageFilter: 'all',
      setStageFilter: (stage) => set({ stageFilter: stage }),
      
      sourceFilter: 'all',
      setSourceFilter: (source) => set({ sourceFilter: source }),
      
      healthFilter: 'all',
      setHealthFilter: (health) => set({ healthFilter: health }),
      
      searchQuery: '',
      setSearchQuery: (query) => set({ searchQuery: query }),

      // Modal State
      convertDetailOpen: false,
      setConvertDetailOpen: (open) => set({ convertDetailOpen: open }),
      
      convertFormOpen: false,
      setConvertFormOpen: (open) => set({ convertFormOpen: open }),
      
      bulkImportOpen: false,
      setBulkImportOpen: (open) => set({ bulkImportOpen: open }),

      // Settings
      activeSettingsTab: 'sources',
      setActiveSettingsTab: (tab) => set({ activeSettingsTab: tab }),

      // Health Configuration
      healthFactorWeights: DEFAULT_HEALTH_WEIGHTS,
      setHealthFactorWeights: (weights) => set({ healthFactorWeights: weights }),
    }),
    {
      name: 'dependify-storage',
      partialize: (state) => ({ 
        user: state.user, 
        sidebarCollapsed: state.sidebarCollapsed,
        healthFactorWeights: state.healthFactorWeights
      }),
    }
  )
)
