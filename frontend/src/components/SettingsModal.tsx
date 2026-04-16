import { useState, useEffect } from 'react';
import { useFirewallStore } from '../store/firewallStore';
import { X, Settings2 } from 'lucide-react';

export function SettingsModal() {
  const { settings, updateSettings, isStreaming } = useFirewallStore();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    document.addEventListener('open-settings', handleOpen);
    return () => document.removeEventListener('open-settings', handleOpen);
  }, []);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-surface border border-gray-700 p-6 rounded-xl shadow-2xl w-full max-w-md">
        <div className="flex justify-between items-center mb-6 border-b border-gray-800 pb-4">
          <h2 className="text-lg font-bold text-gray-200 flex items-center">
            <Settings2 className="w-5 h-5 mr-2 text-electricBlue" />
            Firewall Configuration
          </h2>
          <button onClick={() => setIsOpen(false)} className="text-gray-500 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-6">
          <div>
            <label className="flex justify-between text-sm text-gray-400 mb-2">
              <span>Similarity Threshold</span>
              <span className="font-mono text-electricBlue">{settings.threshold.toFixed(2)}</span>
            </label>
            <input 
              type="range" min="0.7" max="0.99" step="0.01" 
              value={settings.threshold} 
              onChange={(e) => updateSettings({ threshold: parseFloat(e.target.value) })}
              className="w-full accent-electricBlue"
            />
            <p className="text-xs text-gray-600 mt-1">Minimum vector cosine similarity to trigger an intercept.</p>
          </div>

          <div>
            <label className="flex justify-between text-sm text-gray-400 mb-2">
              <span>Streaming Delay (ms/token)</span>
              <span className="font-mono text-electricBlue">{settings.speed}ms</span>
            </label>
            <input 
              type="range" min="10" max="200" step="5" 
              value={settings.speed} 
              onChange={(e) => updateSettings({ speed: parseInt(e.target.value) })}
              className="w-full accent-electricBlue"
              disabled={isStreaming}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <span className="text-sm text-gray-200 font-medium block">Auto-Correct Hallucinations</span>
              <span className="text-xs text-gray-500">If disabled, only flags intercepts visually.</span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" className="sr-only peer" 
                checked={settings.autoCorrect}
                onChange={(e) => updateSettings({ autoCorrect: e.target.checked })}
                disabled={isStreaming}
              />
              <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-verifiedGreen"></div>
            </label>
          </div>
          
          <div>
            <label className="text-sm text-gray-400 mb-2 block">Model Pipeline</label>
            <select 
              className="w-full bg-gray-900 border border-gray-700 text-sm text-gray-300 rounded p-2 outline-none focus:border-electricBlue transition-colors font-mono"
              value={settings.model}
              onChange={(e) => updateSettings({ model: e.target.value })}
              disabled={isStreaming}
            >
              <option>GPT-4o</option>
              <option>Claude 3 Sonnet</option>
              <option>Gemini 1.5 Pro</option>
            </select>
          </div>
        </div>

        <div className="mt-8 pt-4 border-t border-gray-800 flex justify-end">
          <button 
            onClick={() => setIsOpen(false)}
            className="px-4 py-2 bg-electricBlue hover:bg-blue-400 text-black font-semibold rounded transition-colors text-sm"
          >
            Apply & Close
          </button>
        </div>
      </div>
    </div>
  );
}
