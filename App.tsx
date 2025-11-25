import React, { useState, Suspense } from 'react';
import { Sidebar } from './components/ui/Sidebar';
import { GraphContainer } from './components/graphs/GraphContainer';
import { PlaceholderView } from './components/graphs/implementations/PlaceholderView';
import { getGraphData } from './services/dataService';
import { LibraryId } from './types';
import { Loader2 } from 'lucide-react';

// Lazy load heavy graph components
const ForceGraphView = React.lazy(() => import('./components/graphs/implementations/ForceGraphView'));
const ReactFlowView = React.lazy(() => import('./components/graphs/implementations/ReactFlowView'));
const CytoscapeView = React.lazy(() => import('./components/graphs/implementations/CytoscapeView'));
const VisNetworkView = React.lazy(() => import('./components/graphs/implementations/VisNetworkView'));
const D3GraphView = React.lazy(() => import('./components/graphs/implementations/D3GraphView'));
const SigmaGraphView = React.lazy(() => import('./components/graphs/implementations/SigmaGraphView'));
const VisxGraphView = React.lazy(() => import('./components/graphs/implementations/VisxGraphView'));

const App: React.FC = () => {
  const [activeLib, setActiveLib] = useState<LibraryId>('force-graph');
  const data = getGraphData();

  const renderActiveGraph = () => {
    switch (activeLib) {
      case 'force-graph':
        return <ForceGraphView data={data} />;
      case 'reactflow':
        return <ReactFlowView data={data} />;
      case 'cytoscape':
        return <CytoscapeView data={data} />;
      case 'vis-network':
        return <VisNetworkView data={data} />;
      case 'react-d3':
        return <D3GraphView data={data} />;
      case 'sigma':
        return <SigmaGraphView data={data} />;
      case 'visx':
        return <VisxGraphView data={data} />;
      case 'react-digraph':
      case 'memgraph':
      case 'graphire':
      case 'regraph':
      case 'ogma':
      default:
        // Using placeholder for libraries that require complex setups, 
        // WebGL contexts that might crash in preview, or commercial keys.
        return <PlaceholderView id={activeLib} />;
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      <Sidebar activeLibrary={activeLib} onSelect={setActiveLib} />
      
      <main className="flex-1 h-full overflow-hidden relative">
        <GraphContainer libraryId={activeLib}>
          <Suspense fallback={
            <div className="w-full h-full flex items-center justify-center">
              <Loader2 className="animate-spin text-primary" size={32} />
              <span className="ml-2 text-slate-500 font-medium">Loading Engine...</span>
            </div>
          }>
            {renderActiveGraph()}
          </Suspense>
        </GraphContainer>
      </main>
    </div>
  );
};

export default App;