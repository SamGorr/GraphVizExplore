import React from 'react';
import { LIBRARIES } from '../../constants';
import { LibraryId } from '../../types';

interface SidebarProps {
  activeLibrary: LibraryId;
  onSelect: (id: LibraryId) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeLibrary, onSelect }) => {
  return (
    <div className="w-64 h-full bg-surface border-r border-slate-200 flex flex-col overflow-hidden">
      <div className="p-6 border-b border-slate-100">
        <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-primary"></span>
          GraphViz
        </h1>
        <p className="text-xs text-slate-500 mt-1">Banking Network Explorer</p>
      </div>
      
      <div className="flex-1 overflow-y-auto py-4">
        <div className="px-4 mb-2">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Libraries</span>
        </div>
        <nav className="space-y-1 px-2">
          {LIBRARIES.map((lib) => {
            const Icon = lib.icon;
            const isActive = activeLibrary === lib.id;
            return (
              <button
                key={lib.id}
                onClick={() => onSelect(lib.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-md transition-all duration-200 ${
                  isActive
                    ? 'bg-slate-100 text-primary'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon size={18} className={isActive ? 'text-primary' : 'text-slate-400'} />
                <div className="flex flex-col items-start text-left">
                  <span>{lib.name}</span>
                  {lib.isCommercial && (
                    <span className="text-[10px] leading-none bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full mt-0.5">
                      PAID
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-slate-100 bg-slate-50">
        <div className="text-xs text-slate-500">
          <p>Nodes: 300</p>
          <p>Edges: 450</p>
          <p>Dataset: Mock Banking</p>
        </div>
      </div>
    </div>
  );
};