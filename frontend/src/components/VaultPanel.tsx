import { useFirewallStore } from '../store/firewallStore';
import { Lock, FileText, Database, UploadCloud, Loader } from 'lucide-react';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useState, useEffect, useRef } from 'react';

type VaultDoc = { id: string; name: string; type: string; pages: number; chunksIndexed: number; };
type Workspace = { id: string; name: string; updated_at: string };

export function VaultPanel() {
  const { activeWorkspaceId, setActiveWorkspaceId } = useFirewallStore();
  const [docs, setDocs] = useState<VaultDoc[]>([]);
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchWorkspaces = async () => {
      try {
          const res = await fetch("http://localhost:8000/workspaces/");
          const data = await res.json();
          setWorkspaces(data);
          if (!activeWorkspaceId && data.length > 0) setActiveWorkspaceId(data[0].id);
      } catch (e) {}
  };

  useEffect(() => {
      fetchWorkspaces();
  }, []);

  const fetchVault = async () => {
      if (!activeWorkspaceId) return;
      try {
          const res = await fetch(`http://localhost:8000/workspaces/${activeWorkspaceId}/vault`);
          const data = await res.json();
          setDocs(data);
      } catch (err) {}
  };

  useEffect(() => {
      fetchVault();
  }, [activeWorkspaceId]);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file || !activeWorkspaceId) return;
      
      setIsUploading(true);
      const formData = new FormData();
      formData.append("file", file);
      formData.append("workspace_id", activeWorkspaceId);
      
      try {
          await fetch(`http://localhost:8000/upload`, {
              method: "POST",
              body: formData,
          });
          await fetchVault();
      } catch (err) {
          console.error("Upload failed", err);
      } finally {
          setIsUploading(false);
          if (fileInputRef.current) fileInputRef.current.value = '';
      }
  };

  const createWorkspace = async () => {
      const name = prompt("Enter Workspace Name (e.g. Q4 Finance):");
      if (!name) return;
      try {
          const res = await fetch("http://localhost:8000/workspaces/", {
              method: "POST", headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ name })
          });
          const ws = await res.json();
          await fetchWorkspaces();
          setActiveWorkspaceId(ws.id);
      } catch (err) {}
  };

  return (
    <div className="h-full flex flex-col bg-surface border-r border-gray-800">
      <div className="p-4 border-b border-gray-800 flex items-center space-x-3 bg-gray-900/50">
        <div className="relative">
          <Lock className="w-5 h-5 text-verifiedGreen" />
          {activeWorkspaceId && <span className="absolute top-0 right-0 w-2 h-2 rounded-full bg-verifiedGreen animate-pulse"></span>}
        </div>
        <div className="flex-1">
            <select 
                className="w-full bg-transparent text-sm font-mono font-semibold text-gray-200 tracking-wide uppercase outline-none focus:text-electricBlue"
                value={activeWorkspaceId || ""}
                onChange={(e) => {
                    if (e.target.value === "NEW") createWorkspace();
                    else setActiveWorkspaceId(e.target.value);
                }}
            >
                <option value="" disabled>Select Context</option>
                {workspaces.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                <option value="NEW">+ NEW WORKSPACE</option>
            </select>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {!activeWorkspaceId && <p className="text-gray-500 text-sm text-center outline-none mt-8">Select a workspace to view vault.</p>}
        {activeWorkspaceId && docs.length === 0 && <p className="text-gray-500 text-xs mt-8 italic text-center outline-none">No documents in vault.</p>}
        {docs.map(doc => {
          return (
            <motion.div
              key={doc.id}
              className="p-3 rounded-lg border bg-gray-900/50 transition-colors border-electricBlue/20 shadow-[0_0_10px_rgba(0,212,255,0.05)]"
            >
              <div className="flex items-start space-x-3">
                <div className="p-2 rounded bg-gray-800 text-electricBlue">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-200 truncate" title={doc.name}>
                    {doc.name}
                  </p>
                  <p className="text-xs text-gray-500 mt-1 uppercase">
                    {doc.type} • {doc.pages} PAGES
                  </p>
                </div>
              </div>
              <div className="mt-3 flex items-center space-x-2 text-xs text-gray-400">
                <Database className="w-3 h-3 text-gray-500" />
                <span>{doc.chunksIndexed.toLocaleString()} chunks indexed</span>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="p-4 border-t border-gray-800">
        <input type="file" className="hidden" ref={fileInputRef} onChange={handleFileUpload} accept="application/pdf,.txt" />
        <button 
          onClick={() => activeWorkspaceId && fileInputRef.current?.click()}
          disabled={!activeWorkspaceId || isUploading}
          className={`w-full py-6 border-2 border-dashed border-gray-700 bg-gray-900/30 rounded-lg transition-colors group flex flex-col items-center justify-center space-y-2 ${activeWorkspaceId && !isUploading ? 'hover:border-electricBlue/50 hover:bg-gray-900 cursor-pointer' : 'cursor-not-allowed opacity-50'}`}>
          {isUploading ? <Loader className="w-6 h-6 text-electricBlue animate-spin" /> : <UploadCloud className="w-6 h-6 text-gray-500 group-hover:text-electricBlue" />}
          <span className="text-xs text-gray-500 group-hover:text-electricBlue font-medium">
              {isUploading ? 'Vectorizing...' : (activeWorkspaceId ? 'Upload (PDF or TXT)' : 'Select workspace first')}
          </span>
        </button>
      </div>
    </div>
  );
}
