import React from 'react';
import { LIBRARIES } from '../../constants';
import { LibraryId } from '../../types';
import { ExternalLink } from 'lucide-react';

interface GraphContainerProps {
  libraryId: LibraryId;
  children: React.ReactNode;
}

export const GraphContainer: React.FC<GraphContainerProps> = ({ libraryId, children }) => {
  const config = LIBRARIES.find(l => l.id === libraryId);

  if (!config) return null;

  return (
    <div className="flex flex-col h-full w-full bg-slate-50 relative">
      <div className="absolute top-0 left-0 right-0 z-10 bg-white/90 backdrop-blur-sm border-b border-slate-200 px-6 py-4 flex justify-between items-center shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-900">{config.name}</h2>
          <p className="text-sm text-slate-500">{config.description}</p>
        </div>
        <div className="flex items-center gap-2">
            {config.isCommercial && (
                 <span className="px-2 py-1 text-xs font-medium bg-amber-100 text-amber-700 rounded border border-amber-200">
                    Commercial License
                 </span>
            )}
          <button className="p-2 text-slate-400 hover:text-primary hover:bg-blue-50 rounded-full transition-colors" title="Documentation">
            <ExternalLink size={18} />
          </button>
        </div>
      </div>
      
      <div className="flex-1 w-full h-full pt-[73px] overflow-hidden relative">
        {children}
      </div>
    </div>
  );
};