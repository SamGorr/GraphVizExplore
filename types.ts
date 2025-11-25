export enum NodeType {
  INDIVIDUAL = 'INDIVIDUAL',
  COMPANY = 'COMPANY',
}

export interface GraphNode {
  id: string;
  label: string;
  type: NodeType;
  balance: number; // Mock financial data
  // For layout/positioning (optional, used by some libs)
  x?: number;
  y?: number;
  val?: number; // For node size
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  amount: number;
  date: string;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export type LibraryId = 
  | 'force-graph'
  | 'reactflow'
  | 'cytoscape'
  | 'vis-network'
  | 'sigma'
  | 'regraph' 
  | 'react-d3'
  | 'visx'
  | 'react-digraph'
  | 'memgraph'
  | 'graphire'
  | 'ogma';

export interface LibraryConfig {
  id: LibraryId;
  name: string;
  description: string;
  isCommercial?: boolean;
  status: 'implemented' | 'placeholder';
}