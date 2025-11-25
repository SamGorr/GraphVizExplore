import { GraphData, GraphNode, GraphEdge, NodeType } from '../types';
import { NODE_COUNT, EDGE_COUNT } from '../constants';

const generateMockData = (): GraphData => {
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];

  // Generate Nodes
  for (let i = 0; i < NODE_COUNT; i++) {
    const type = Math.random() > 0.7 ? NodeType.COMPANY : NodeType.INDIVIDUAL;
    nodes.push({
      id: `n-${i}`,
      label: type === NodeType.COMPANY ? `Corp ${i}` : `User ${i}`,
      type: type,
      balance: Math.floor(Math.random() * 100000),
      val: type === NodeType.COMPANY ? 20 : 10, // Visual weight
    });
  }

  // Generate Edges (Transactions)
  for (let i = 0; i < EDGE_COUNT; i++) {
    const sourceIndex = Math.floor(Math.random() * NODE_COUNT);
    let targetIndex = Math.floor(Math.random() * NODE_COUNT);
    
    // Avoid self-loops
    while (sourceIndex === targetIndex) {
      targetIndex = Math.floor(Math.random() * NODE_COUNT);
    }

    edges.push({
      id: `e-${i}`,
      source: nodes[sourceIndex].id,
      target: nodes[targetIndex].id,
      amount: Math.floor(Math.random() * 5000) + 100,
      date: new Date().toISOString(),
    });
  }

  return { nodes, edges };
};

// Singleton-like data store to ensure all tabs share same data instance
let cachedData: GraphData | null = null;

export const getGraphData = (): GraphData => {
  if (!cachedData) {
    cachedData = generateMockData();
  }
  return cachedData;
};