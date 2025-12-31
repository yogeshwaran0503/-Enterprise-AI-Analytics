import React from 'react';
import { LayoutDashboard, MessageSquare, PlusCircle, Database } from 'lucide-react';

interface SidebarProps {
  onReset: () => void;
  toggleChat: () => void;
  datasetName: string | undefined;
}

export const Sidebar: React.FC<SidebarProps> = ({ onReset, toggleChat, datasetName }) => {
  return (
    <div className="w-20 lg:w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between h-screen fixed left-0 top-0 z-40 transition-all">
      <div>
        <div className="h-16 flex items-center justify-center lg:justify-start lg:px-6 border-b border-slate-800">
          <div className="w-8 h-8 bg-gradient-to-tr from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shrink-0 shadow-lg shadow-blue-500/20">
             <span className="text-white font-bold text-lg">I</span>
          </div>
          <span className="ml-3 font-bold text-xl text-white hidden lg:block tracking-tight">InsightFlow</span>
        </div>

        <nav className="p-4 space-y-2">
          <button className="w-full flex items-center gap-3 px-3 py-3 bg-primary-500/10 text-primary-400 rounded-xl border border-primary-500/20">
             <LayoutDashboard size={20} />
             <span className="hidden lg:block font-medium">Dashboard</span>
          </button>
          
          <button 
             onClick={toggleChat}
             className="w-full flex items-center gap-3 px-3 py-3 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
          >
             <MessageSquare size={20} />
             <span className="hidden lg:block font-medium">Ask AI Assistant</span>
          </button>

          <button 
            onClick={onReset}
            className="w-full flex items-center gap-3 px-3 py-3 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
          >
             <PlusCircle size={20} />
             <span className="hidden lg:block font-medium">New Project</span>
          </button>
        </nav>
      </div>

      <div className="p-4 border-t border-slate-800">
        <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs text-white border border-slate-600">
                <Database size={14} />
             </div>
             <div className="hidden lg:block overflow-hidden">
                <p className="text-sm font-medium text-white truncate">{datasetName || 'No Dataset'}</p>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Active Instance</p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};