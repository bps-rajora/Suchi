import { useState, useRef, useEffect } from 'react';
import { useSuchiStream } from './hooks/useSuchiStream';
import { SuchiStreamRenderer } from './components/SuchiStreamRenderer';

function App() {
  const [prompt, setPrompt] = useState("");
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [workspaces, setWorkspaces] = useState<any[]>([]);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newWorkspaceName, setNewWorkspaceName] = useState("");
  
  const { streamData, setStreamData, isStreaming, error, startStream } = useSuchiStream();

  const fetchWorkspaces = async () => {
      try {
          const res = await fetch("http://localhost:8000/workspaces/");
          const data = await res.json();
          setWorkspaces(data);
          if (data.length > 0 && !activeWorkspaceId) {
              setActiveWorkspaceId(data[0].id);
          }
      } catch (err) {
          console.error("Failed to fetch workspaces");
      }
  };

  const createWorkspace = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!newWorkspaceName.trim()) return;
      try {
          const res = await fetch("http://localhost:8000/workspaces/", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ name: newWorkspaceName })
          });
          const data = await res.json();
          setWorkspaces([data, ...workspaces]);
          setActiveWorkspaceId(data.id);
          setNewWorkspaceName("");
      } catch (err) {}
  };

  const fetchMessages = async (wsId: string) => {
      try {
          const res = await fetch(`http://localhost:8000/workspaces/${wsId}/messages`);
          const data = await res.json();
          setMessages(data);
      } catch (err) {}
  };

  useEffect(() => {
      fetchWorkspaces();
  }, []);

  const deleteWorkspace = async (e: React.MouseEvent, wsId: string) => {
      e.stopPropagation();
      try {
          await fetch(`http://localhost:8000/workspaces/${wsId}`, {
              method: "DELETE"
          });
          const newWs = workspaces.filter(w => w.id !== wsId);
          setWorkspaces(newWs);
          if (activeWorkspaceId === wsId) {
              setActiveWorkspaceId(newWs.length > 0 ? newWs[0].id : null);
              if (newWs.length === 0) setMessages([]);
          }
      } catch (err) {}
  };

  useEffect(() => {
      if (activeWorkspaceId) {
          fetchMessages(activeWorkspaceId);
          setStreamData([]); // Clear active stream
          setUploadStatus(null);
      }
  }, [activeWorkspaceId]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeWorkspaceId) return;
    
    setUploadStatus("Uploading & processing...");
    const formData = new FormData();
    formData.append("workspace_id", activeWorkspaceId);
    formData.append("file", file);
    
    try {
      const response = await fetch("http://localhost:8000/upload", {
        method: "POST",
        body: formData,
      });
      
      if (!response.ok) throw new Error("Upload failed");
      const data = await response.json();
      setUploadStatus(`Success: ${data.chunks_processed} chunks added to Qdrant.`);
    } catch (err: any) {
      setUploadStatus(`Error: ${err.message}`);
    }
  };

  const handleChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || !activeWorkspaceId) return;
    
    // Add prompt to local messages optimistically
    const userMsg = { id: Date.now().toString(), role: "user", content: prompt };
    setMessages(prev => [...prev, userMsg]);
    
    const p = prompt;
    setPrompt("");
    
    await startStream(activeWorkspaceId, p);
    
    // Refresh messages to capture the final backend state of the assistant message
    fetchMessages(activeWorkspaceId);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex overflow-hidden selection:bg-indigo-500/30">
      
      {/* Sidebar */}
      <aside className="w-72 bg-slate-900 border-r border-white/5 flex flex-col h-screen">
          <div className="p-6 border-b border-white/5">
              <h1 className="text-2xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400">
                Project Suchi
              </h1>
              <div className="text-xs font-semibold tracking-wider text-slate-500 uppercase mt-1">
                  Vaults & Sessions
              </div>
          </div>
          
          <div className="p-4 border-b border-white/5">
              <form onSubmit={createWorkspace} className="flex gap-2 text-sm">
                  <input 
                    type="text" 
                    value={newWorkspaceName}
                    onChange={(e) => setNewWorkspaceName(e.target.value)}
                    placeholder="New chat name..."
                    className="flex-1 bg-slate-800 rounded px-3 py-2 text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                  <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 px-3 py-2 rounded font-bold transition-colors">
                      +
                  </button>
              </form>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-1 custom-scrollbar">
              {workspaces.map(ws => (
                  <div key={ws.id} className={`group flex items-center justify-between w-full text-left px-3 py-2 rounded-lg transition-all font-medium text-sm ${
                          activeWorkspaceId === ws.id 
                          ? 'bg-indigo-500/10 text-indigo-300' 
                          : 'bg-transparent text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                      }`}>
                      <button 
                          onClick={() => setActiveWorkspaceId(ws.id)}
                          className="flex-1 text-left truncate pr-2"
                      >
                          {ws.name}
                      </button>
                      <button onClick={(e) => deleteWorkspace(e, ws.id)} className="opacity-0 group-hover:opacity-100 transition-opacity hover:text-red-400">
                          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                      </button>
                  </div>
              ))}
          </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen relative">
          
          {/* Header Controls */}
          {activeWorkspaceId && (
          <header className="h-20 flex items-center justify-between px-8 bg-slate-900/50 backdrop-blur-sm border-b border-white/5 z-10">
              <div className="font-semibold text-lg text-slate-300">
                  {workspaces.find(w => w.id === activeWorkspaceId)?.name || 'Loading session...'}
              </div>
              <div className="flex items-center gap-4">
                <input 
                  type="file" 
                  className="hidden" 
                  ref={fileInputRef} 
                  onChange={handleUpload}
                  accept=".txt,.pdf"
                />
                {uploadStatus && (
                  <div className="text-xs text-indigo-300 font-mono">{uploadStatus}</div>
                )}
                <button 
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 bg-slate-800 border border-slate-700 hover:border-indigo-500/50 hover:bg-slate-700 transition-all rounded text-sm font-semibold shadow-sm focus:ring-1 focus:ring-indigo-500"
                >
                  Upload Ground Truth
                </button>
              </div>
          </header>
          )}

          {/* Chat History & Stream Container */}
          <div className="flex-1 overflow-y-auto px-8 py-8 custom-scrollbar pb-40">
              
              <div className="max-w-4xl mx-auto space-y-8">
                  {messages.map((m, idx) => (
                      <div key={m.id || idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[85%] rounded-3xl p-8 ${
                              m.role === 'user' 
                              ? 'bg-indigo-600/20 text-indigo-100 font-medium shadow-md shadow-indigo-900/10 rounded-br-md border border-indigo-500/20' 
                              : 'bg-[#1e1e1e] border border-white/5 shadow-xl rounded-bl-md text-slate-300 leading-relaxed font-sans tracking-wide whitespace-pre-wrap'
                          }`}>
                              {m.role === 'user' ? m.content : <SuchiStreamRenderer blocks={m.content} isHistorical={true} />}
                          </div>
                      </div>
                  ))}
                  
                  {/* Active Stream Panel */}
                  {isStreaming && streamData.length > 0 && (
                       <div className="flex justify-start">
                          <div className="max-w-[85%] bg-[#1e1e1e] border border-indigo-500/30 shadow-[0_0_20px_rgba(99,102,241,0.1)] rounded-3xl rounded-bl-md p-8 shadow-xl">
                              <SuchiStreamRenderer blocks={streamData} isHistorical={false} />
                              <span className="inline-block w-2 h-4 bg-indigo-500 ml-1.5 animate-pulse translate-y-0.5 rounded-[1px]"></span>
                          </div>
                      </div>
                  )}
                  {error && (
                      <div className="text-red-400 bg-red-900/20 p-4 rounded-lg font-mono text-sm border border-red-500/20 max-w-4xl mx-auto">{error}</div>
                  )}
              </div>
          </div>

          {/* Input Box Footer */}
          {activeWorkspaceId && (
          <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-slate-950 via-slate-950 to-transparent">
              <form onSubmit={handleChat} className="max-w-4xl mx-auto relative">
                 <div className="bg-slate-900 rounded-xl p-2 shadow-2xl border border-white/10 flex items-end focus-within:border-indigo-500/50 transition-colors">
                    <textarea
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder="Trigger the stream..."
                      className="w-full bg-transparent text-slate-200 p-3 min-h-[50px] max-h-[200px] resize-none focus:outline-none placeholder:text-slate-600 font-medium custom-scrollbar"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleChat(e);
                        }
                      }}
                    />
                    <button 
                      type="submit" 
                      disabled={isStreaming || !prompt.trim()}
                      className="p-3 mb-1 mr-1 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white rounded transition-all shadow focus:outline-none shrink-0"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                    </button>
                 </div>
              </form>
          </div>
          )}

      </main>
    </div>
  );
}

export default App;
