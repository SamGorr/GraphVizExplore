import React from 'react';
import { LibraryId } from '../../../types';
import { LIBRARIES } from '../../../constants';
import { Code, Lock } from 'lucide-react';

interface PlaceholderViewProps {
  id: LibraryId;
}

export const PlaceholderView: React.FC<PlaceholderViewProps> = ({ id }) => {
  const lib = LIBRARIES.find(l => l.id === id);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50 p-8 text-center">
      <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-6 shadow-inner">
         {lib?.isCommercial ? <Lock size={32} className="text-amber-500" /> : <Code size={32} className="text-slate-400" />}
      </div>
      
      <h3 className="text-2xl font-bold text-slate-800 mb-2">Implementation Placeholder</h3>
      <p className="text-slate-600 max-w-md mb-6">
        The <strong>{lib?.name}</strong> implementation is ready for integration. 
        {lib?.isCommercial 
          ? " This is a commercial library requiring a license key." 
          : " This library follows the standard adapter pattern used in the other examples."}
      </p>

      <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 w-full max-w-2xl text-left">
        <h4 className="text-sm font-semibold text-slate-900 mb-4">Integration Pattern:</h4>
        <pre className="bg-slate-900 text-slate-200 p-4 rounded text-xs overflow-x-auto font-mono">
{`// Adapter Structure for ${lib?.name}
import { ${lib?.name.replace(/ /g, '')} } from '${lib?.id}';

const ${lib?.name.replace(/ /g, '')}Wrapper = ({ data }) => {
  // 1. Transform Data
  const nodes = data.nodes.map(transformNode);
  const edges = data.edges.map(transformEdge);

  // 2. Render Component
  return (
    <${lib?.name.replace(/ /g, '')} 
       nodes={nodes} 
       edges={edges} 
       config={defaultConfig}
    />
  );
}`}
        </pre>
      </div>
    </div>
  );
};