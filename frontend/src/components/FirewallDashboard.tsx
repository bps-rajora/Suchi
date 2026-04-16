import { TopNav } from './TopNav';
import { VaultPanel } from './VaultPanel';
import { StreamOutput } from './StreamOutput';
import { InterceptorLog } from './InterceptorLog';
import { SettingsModal } from './SettingsModal';

export function FirewallDashboard() {
  return (
    <div className="h-screen w-screen bg-background text-gray-200 flex flex-col font-sans overflow-hidden selection:bg-electricBlue/30">
      <TopNav />
      
      <main className="flex-1 flex overflow-hidden">
        <div className="w-1/4 min-w-[300px]">
          <VaultPanel />
        </div>
        
        <div className="w-1/2 min-w-[500px]">
          <StreamOutput />
        </div>
        
        <div className="w-1/4 min-w-[300px]">
          <InterceptorLog />
        </div>
      </main>

      <SettingsModal />
    </div>
  );
}
