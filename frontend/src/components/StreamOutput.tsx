import { useState, useRef, useEffect } from 'react';
import { useFirewallStore } from '../store/firewallStore';
import { useSuchiStream } from '../hooks/useSuchiStream';
import { SuchiStreamRenderer } from './SuchiStreamRenderer';
import { Send, Shield } from 'lucide-react';

export function StreamOutput() {
  const { activeWorkspaceId } = useFirewallStore();
  const { streamData, isStreaming, startStream, error } = useSuchiStream();
  const [prompt, setPrompt] = useState("");
  const [currentPrompt, setCurrentPrompt] = useState("");
  const [history, setHistory] = useState<any[]>([]);
  
  const bottomRef = useRef<HTMLDivElement>(null);

  const fetchHistory = async () => {
      if (!activeWorkspaceId) {
          setHistory([]);
          return;
      }
      try {
          const res = await fetch(`http://localhost:8000/workspaces/${activeWorkspaceId}/messages`);
          const data = await res.json();
          setHistory(data);
      } catch (err) {}
  };

  useEffect(() => {
     fetchHistory();
     setCurrentPrompt(""); // clear stream prompt on swap
  }, [activeWorkspaceId]);

  useEffect(() => {
     if (bottomRef.current) {
         bottomRef.current.scrollIntoView({ behavior: "smooth" });
     }
  }, [streamData, history]);

  const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!prompt.trim() || !activeWorkspaceId || isStreaming) return;
      setCurrentPrompt(prompt);
      await startStream(activeWorkspaceId, prompt);
      setPrompt("");
      await fetchHistory();
  };

  return (
    <div className="h-full flex flex-col relative bg-background overflow-hidden items-stretch border-r border-gray-800">
      <div className="z-10 p-4 border-b border-gray-800 bg-surface/80 backdrop-blur flex items-center justify-between">
         <div className="flex items-center space-x-4">
           <h2 className="font-semibold text-gray-200 tracking-wide uppercase flex items-center">
             <Shield className={`w-4 h-4 mr-2 ${isStreaming ? 'text-verifiedGreen animate-pulse' : 'text-gray-500'}`} />
             Live RAG Stream
           </h2>
           <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
             isStreaming ? 'bg-verifiedGreen/20 text-verifiedGreen' : 'bg-gray-800 text-gray-400'
           }`}>
             {isStreaming ? 'Intercepting...' : 'Ready'}
           </span>
         </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 z-10 font-sans text-sm leading-relaxed whitespace-pre-wrap">
        {!activeWorkspaceId ? (
            <div className="h-full flex items-center justify-center text-gray-500 italic">Select or create a workspace to begin.</div>
        ) : (
            <>
                {history.map((msg, index) => (
                    msg.role === 'user' ? (
                        <div key={index} className="mb-6 p-4 rounded-lg bg-gray-900/40 border border-gray-800 text-electricBlue italic flex items-start space-x-3 shadow-lg max-w-[80%]">
                          <div className="mt-1 sticky top-0">
                            <div className="w-2 h-2 rounded-full bg-electricBlue"></div>
                          </div>
                          <div>
                            <span className="font-semibold text-gray-500 uppercase text-[10px] tracking-widest block mb-1">User Query</span>
                            <span className="text-gray-300">{msg.content}</span>
                          </div>
                        </div>
                    ) : (
                        <div key={index} className="mb-8 pl-2">
                           <SuchiStreamRenderer blocks={msg.content} isHistorical={true} />
                        </div>
                    )
                ))}

                {currentPrompt && (
                    <div className="mb-6 p-4 rounded-lg bg-gray-900/40 border border-gray-800 text-electricBlue italic flex items-start space-x-3 shadow-lg max-w-[80%]">
                      <div className="mt-1 sticky top-0">
                        <div className="w-2 h-2 rounded-full bg-electricBlue"></div>
                      </div>
                      <div>
                        <span className="font-semibold text-gray-500 uppercase text-[10px] tracking-widest block mb-1">User Query</span>
                        <span className="text-gray-300">{currentPrompt}</span>
                      </div>
                    </div>
                )}
                
                <div className="pl-2 pt-2">
                   <SuchiStreamRenderer blocks={streamData} isHistorical={false} />
                   {isStreaming && <span className="inline-block w-2 h-4 bg-verifiedGreen ml-1.5 animate-pulse translate-y-0.5 rounded-[1px]"></span>}
                </div>
                {error && (
                    <div className="mt-4 p-3 bg-red-900/20 text-red-500 border border-red-500/50 rounded">{error}</div>
                )}
                <div ref={bottomRef} className="h-10"></div>
            </>
        )}
      </div>

      <div className="p-4 bg-surface/90 border-t border-gray-800 z-10">
         <form onSubmit={handleSubmit} className="relative">
           <input 
             type="text" 
             value={prompt}
             onChange={e => setPrompt(e.target.value)}
             placeholder={activeWorkspaceId ? "Ask the AI anything about your documents..." : "Locked."}
             className="w-full bg-gray-900 border border-gray-700 rounded-lg py-3 px-4 text-sm text-gray-200 outline-none focus:border-electricBlue transition-colors font-sans"
             disabled={!activeWorkspaceId || isStreaming}
           />
           <button 
                type="submit" 
                className={`absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded transition-colors ${prompt && !isStreaming ? 'bg-electricBlue text-black hover:bg-cyan-400' : 'bg-gray-800 text-gray-600'}`} 
                disabled={!prompt || isStreaming || !activeWorkspaceId}
           >
             <Send className="w-4 h-4" />
           </button>
         </form>
      </div>
    </div>
  );
}
