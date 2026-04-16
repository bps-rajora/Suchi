import { useFirewallStore } from '../store/firewallStore';
import { Settings, Hexagon, Database, Server, TerminalSquare } from 'lucide-react';
import { motion } from 'framer-motion';

export function TopNav() {
  const { pipelineStage } = useFirewallStore();

  const stages = [
    { id: 'llm', label: 'LLM Response', icon: <Server className="w-4 h-4" /> },
    { id: 'interceptor', label: 'Interceptor', icon: <Hexagon className="w-4 h-4" /> },
    { id: 'rag', label: 'RAG Vault', icon: <Database className="w-4 h-4" /> },
    { id: 'output', label: 'User Output', icon: <TerminalSquare className="w-4 h-4" /> },
  ];

  return (
    <header className="h-16 bg-background border-b border-gray-800 flex items-center justify-between px-6 z-20 relative">
      <div className="flex items-center space-x-3">
        <div className="relative">
          <Hexagon className="w-8 h-8 text-electricBlue" />
          <motion.div 
            className="absolute inset-0 border-2 border-electricBlue rounded pl-1 pt-1 opacity-50"
            animate={{ rotate: 360 }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
          />
        </div>
        <div>
          <h1 className="text-lg font-mono font-bold tracking-widest text-electricBlue">
            ⬡ SUCHI
          </h1>
          <p className="text-[10px] uppercase font-sans tracking-widest text-gray-400">
            Self-Healing Hallucination Firewall
          </p>
        </div>
      </div>

      <div className="flex-1 flex justify-center max-w-2xl px-12">
        <div className="w-full flex items-center justify-between relative">
          {/* Connector Line */}
          <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-0.5 bg-gray-800 z-0"></div>
          
          <AnimateActiveConnector stage={pipelineStage} stages={stages.map(s => s.id)} />

          {stages.map((stage) => {
            const isActive = pipelineStage === stage.id;
            return (
              <div key={stage.id} className="relative z-10 flex flex-col items-center group">
                <div className={`
                  w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all bg-background
                  ${isActive 
                    ? stage.id === 'interceptor' ? 'border-warningAmber text-warningAmber shadow-[0_0_15px_rgba(255,170,0,0.5)]' 
                    : 'border-verifiedGreen text-verifiedGreen shadow-[0_0_15px_rgba(0,255,157,0.5)]'
                    : 'border-gray-700 text-gray-500 bg-gray-900 group-hover:border-gray-500'
                  }
                `}>
                  {stage.icon}
                </div>
                <span className={`absolute top-12 text-[10px] font-semibold uppercase tracking-wider whitespace-nowrap
                  ${isActive 
                    ? stage.id === 'interceptor' ? 'text-warningAmber' : 'text-verifiedGreen' 
                    : 'text-gray-600'
                  }
                `}>
                  {stage.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center space-x-4">
        <button className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded transition-colors relative" onClick={() => document.dispatchEvent(new CustomEvent('open-settings'))}>
          <Settings className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}

function AnimateActiveConnector({ stage, stages }: { stage: string, stages: string[] }) {
  if (stage === 'idle') return null;
  const activeIndex = stages.indexOf(stage);
  if (activeIndex === -1) return null;

  const leftPercent = activeIndex === 0 ? 0 : (activeIndex / (stages.length - 1)) * 100;
  
  return (
    <motion.div 
      className="absolute top-1/2 -translate-y-1/2 h-0.5 bg-gradient-to-r from-electricBlue to-verifiedGreen z-0"
      initial={{ left: '0%', width: '0%' }}
      animate={{ 
        width: `${leftPercent}%`
      }}
      transition={{ ease: "easeInOut", duration: 0.3 }}
      style={{ left: 0 }}
    />
  );
}
