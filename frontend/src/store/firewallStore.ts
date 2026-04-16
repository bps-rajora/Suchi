import { create } from 'zustand';

export type LogEvent = {
  id: string;
  type: 'pass' | 'intercept' | 'correct';
  message: string;
  timestamp: number;
};

interface FirewallState {
  activeWorkspaceId: string | null;
  isStreaming: boolean;
  logs: LogEvent[];
  stats: {
    tokensStreamed: number;
    hallucinationsCaught: number;
    totalLatency: number;
  };
  
  // Actions
  setActiveWorkspaceId: (id: string | null) => void;
  setIsStreaming: (isStreaming: boolean) => void;
  addLog: (log: Omit<LogEvent, 'id' | 'timestamp'>) => void;
  incrementTokens: (count: number) => void;
  addHallucinationCaught: (latency: number) => void;
  resetStats: () => void;
}

export const useFirewallStore = create<FirewallState>((set) => ({
  activeWorkspaceId: null,
  isStreaming: false,
  logs: [],
  stats: {
    tokensStreamed: 0,
    hallucinationsCaught: 0,
    totalLatency: 0,
  },

  setActiveWorkspaceId: (id) => set({ activeWorkspaceId: id }),
  setIsStreaming: (isStreaming) => set({ isStreaming }),
  addLog: (log) => set((state) => ({
    logs: [
      {
        ...log,
        id: Math.random().toString(36).substr(2, 9),
        timestamp: Date.now(),
      },
      ...state.logs,
    ].slice(0, 50),
  })),
  incrementTokens: (count) => set((state) => ({
    stats: { ...state.stats, tokensStreamed: state.stats.tokensStreamed + count }
  })),
  addHallucinationCaught: (latency) => set((state) => ({
    stats: { 
      ...state.stats, 
      hallucinationsCaught: state.stats.hallucinationsCaught + 1,
      totalLatency: state.stats.totalLatency + latency,
    }
  })),
  resetStats: () => set(() => ({
    logs: [],
    stats: { tokensStreamed: 0, hallucinationsCaught: 0, totalLatency: 0 },
    isStreaming: false,
  }))
}));
