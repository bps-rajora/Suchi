import { useState, useCallback } from 'react';
import { useFirewallStore } from '../store/firewallStore';

export type ChatBlock = {
    type: "token" | "correction";
    text?: string;
    original_hallucination?: string;
    corrected_text?: string;
    source_file?: string;
};

export function useSuchiStream() {
  const [streamData, setStreamData] = useState<ChatBlock[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addHallucinationCaught = useFirewallStore(state => state.addHallucinationCaught);
  const incrementTokens = useFirewallStore(state => state.incrementTokens);
  const addLog = useFirewallStore(state => state.addLog);

  const startStream = useCallback(async (workspace_id: string, prompt: string) => {
    setIsStreaming(true);
    setError(null);
    setStreamData([]); // clear for new generation

    try {
      const response = await fetch("http://localhost:8000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workspace_id, prompt }),
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      if (!response.body) throw new Error("No response body");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      
      let done = false;
      
      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;
        
        if (value) {
          const chunk = decoder.decode(value, { stream: !done });
          const lines = chunk.split('\n');
          
          for (const line of lines) {
            if (line.startsWith('data: ')) {
               const dataStr = line.substring(6).trim();
               if (dataStr === '[DONE]') {
                 setIsStreaming(false);
                 return;
               }
               if (dataStr) {
                 try {
                   const data = JSON.parse(dataStr);
                   if (data.error) {
                     setError(data.error);
                     setIsStreaming(false);
                     return;
                   }
                   if (data.type) {
                     if (data.type === "token") {
                         incrementTokens(1);
                     } else if (data.type === "correction") {
                         addHallucinationCaught(data.latency_ms || 200);
                         addLog({
                             type: 'correct',
                             message: `Corrected: "${data.original_hallucination}" -> "${data.corrected_text}"`
                         });
                     }
                     setStreamData(prev => [...prev, data as ChatBlock]);
                   }
                 } catch (e) {
                   console.error("JSON parse error:", e, dataStr);
                 }
               }
            }
          }
        }
      }
    } catch (e: any) {
      setError(e.message);
    } finally {
      setIsStreaming(false);
    }
  }, []);

  return { streamData, setStreamData, isStreaming, error, startStream };
}
