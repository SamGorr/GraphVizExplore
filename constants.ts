import { LibraryConfig } from './types';
import { 
  Share2, 
  Workflow, 
  CircleDot, 
  Network, 
  Activity, 
  Globe, 
  Cpu, 
  Box,
  Layers,
  GitGraph,
  Hexagon,
  Minimize2
} from 'lucide-react';

export const NODE_COUNT = 300;
export const EDGE_COUNT = 450; // ~1.5 degrees of connections

export const COLORS = {
  individual: '#3b82f6', // blue-500
  company: '#a855f7',    // purple-500
  edge: '#cbd5e1',       // slate-300
  highlight: '#ef4444',  // red-500
};

export const LIBRARIES: (LibraryConfig & { icon: any })[] = [
  { 
    id: 'force-graph', 
    name: 'React Force Graph', 
    description: 'High-performance 2D/3D/VR force-directed graph using HTML5 Canvas.',
    status: 'implemented',
    icon: Share2
  },
  { 
    id: 'reactflow', 
    name: 'React Flow', 
    description: 'Node-based UI library. Great for workflows, capable of graphs.',
    status: 'implemented',
    icon: Workflow
  },
  { 
    id: 'cytoscape', 
    name: 'Cytoscape.js', 
    description: 'Rich analysis and visualization library, very mature.',
    status: 'implemented',
    icon: CircleDot
  },
  { 
    id: 'vis-network', 
    name: 'Vis Network', 
    description: 'Classic DOM/Canvas library handling large dynamic networks.',
    status: 'implemented',
    icon: Network
  },
  { 
    id: 'react-d3', 
    name: 'react-d3-graph', 
    description: 'Lightweight, D3-based graph component.',
    status: 'implemented',
    icon: Activity
  },
  { 
    id: 'sigma', 
    name: 'Sigma.js', 
    description: 'WebGL-based, optimized for large networks.',
    status: 'implemented',
    icon: Globe
  },
  { 
    id: 'visx', 
    name: 'Visx', 
    description: 'Low-level visualization primitives by Airbnb.',
    status: 'implemented',
    icon: Layers
  },
  { 
    id: 'react-digraph', 
    name: 'react-digraph', 
    description: 'Created by Uber for DAGs and complex editors.',
    status: 'placeholder',
    icon: GitGraph
  },
  { 
    id: 'memgraph', 
    name: '@memgraph/orb', 
    description: 'High-performance rendering for Memgraph DB.',
    status: 'placeholder',
    icon: Hexagon
  },
  { 
    id: 'graphire', 
    name: 'Graphire', 
    description: 'GPU accelerated graph visualization.',
    status: 'placeholder',
    icon: Cpu
  },
  { 
    id: 'regraph', 
    name: 'ReGraph', 
    description: 'Commercial high-performance toolkit by Cambridge Intelligence.',
    isCommercial: true,
    status: 'placeholder',
    icon: Box
  },
  { 
    id: 'ogma', 
    name: 'Ogma React', 
    description: 'Commercial enterprise-grade library by Linkurious.',
    isCommercial: true,
    status: 'placeholder',
    icon: Minimize2
  },
];