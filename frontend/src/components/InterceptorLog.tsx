import { useFirewallStore } from '../store/firewallStore';
import { Activity, ShieldAlert, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function InterceptorLog() {
  const { logs, stats } = useFirewallStore();

  return (
    <div className="h-full flex flex-col bg-surface border-l border-gray-800 font-mono text-xs">
      <div className="p-4 border-b border-gray-800 flex items-center justify-between bg-gray-900/50">
        <div className="flex items-center space-x-3">
          <Activity className="w-4 h-4 text-electricBlue" />
          <h2 className="font-semibold text-gray-200 tracking-wide uppercase">Interceptor Log</h2>
        </div>
        <span className="w-2 h-2 rounded-full bg-electricBlue animate-pulse"></span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2 flex flex-col-reverse">
        <AnimatePresence>
          {logs.map((log) => (
            <motion.div
              key={log.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className="p-2 rounded bg-gray-900/50 border border-gray-800 flex items-start space-x-2"
            >
              <div className="mt-0.5">
                {log.type === 'pass' && <CheckCircle2 className="w-3 h-3 text-gray-500" />}
                {log.type === 'intercept' && <ShieldAlert className="w-3 h-3 text-warningAmber" />}
                {log.type === 'correct' && <ShieldCheck className="w-3 h-3 text-verifiedGreen" />}
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-center text-[10px] text-gray-500 mb-1">
                  <span>SYS_EVT_{log.id.toUpperCase()}</span>
                  <span>{new Date(log.timestamp).toISOString().split('T')[1].slice(0, -1)}</span>
                </div>
                <p className={`
                  ${log.type === 'pass' ? 'text-gray-400' : ''}
                  ${log.type === 'intercept' ? 'text-warningAmber' : ''}
                  ${log.type === 'correct' ? 'text-verifiedGreen' : ''}
                `}>
                  {log.message}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="p-4 border-t border-gray-800 bg-gray-900/50 space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-gray-500">Tokens Streamed</span>
          <span className="text-gray-300 font-bold">{stats.tokensStreamed}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-gray-500">Hallucinations Caught</span>
          <span className="text-dangerRed font-bold">{stats.hallucinationsCaught}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-gray-500">Avg Rectification Latency</span>
          <span className="text-verifiedGreen font-bold">
            {stats.hallucinationsCaught > 0 
              ? Math.round(stats.totalLatency / stats.hallucinationsCaught) 
              : 0}ms
          </span>
        </div>
      </div>
    </div>
  );
}
