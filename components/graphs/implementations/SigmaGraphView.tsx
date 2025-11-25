import React, { useEffect, useRef } from 'react';
import Graph from 'graphology';
import Sigma from 'sigma';
import { GraphData, NodeType } from '../../../types';
import { COLORS } from '../../../constants';

interface SigmaGraphViewProps {
  data: GraphData;
}

const SigmaGraphView: React.FC<SigmaGraphViewProps> = ({ data }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sigmaRef = useRef<Sigma | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // 1. Initialize Graphology Graph
    // We enable 'multi' to allow multiple edges (transactions) between the same nodes.
    // Without this, graphology throws an error on duplicate source-target pairs.
    const graph = new Graph({ multi: true });

    // 2. Add Nodes
    // Sigma requires x, y, size, color on nodes.
    // Since our mock data might not have positions, we'll generate a circular layout.
    const nodeCount = data.nodes.length;
    const radius = 500; // Size of the circle

    data.nodes.forEach((node, i) => {
      const angle = (i * 2 * Math.PI) / nodeCount;
      
      // Simple Circular Layout
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;

      graph.addNode(node.id, {
        label: node.label,
        x: x,
        y: y,
        size: node.type === NodeType.COMPANY ? 12 : 6,
        color: node.type === NodeType.COMPANY ? COLORS.company : COLORS.individual,
        type: node.type // storing for potential future use
      });
    });

    // 3. Add Edges
    data.edges.forEach((edge) => {
      // Ensure source/target exist before adding edge to prevent crashes
      if (graph.hasNode(edge.source) && graph.hasNode(edge.target)) {
        // addEdge automatically generates a unique ID for the edge if not provided,
        // allowing multiple edges between the same nodes in a multi-graph.
        graph.addEdge(edge.source, edge.target, {
            size: 1, 
            color: COLORS.edge,
            originalId: edge.id 
        });
      }
    });

    // 4. Initialize Sigma WebGL Renderer
    // Sigma v2+ is highly performant and uses WebGL
    sigmaRef.current = new Sigma(graph, containerRef.current, {
        minCameraRatio: 0.1,
        maxCameraRatio: 10,
        allowInvalidContainer: true,
        renderEdgeLabels: false,
    });

    // Cleanup
    return () => {
      if (sigmaRef.current) {
        sigmaRef.current.kill();
      }
    };
  }, [data]);

  return (
    <div className="w-full h-full relative bg-slate-50">
      <div ref={containerRef} className="w-full h-full" />
      
      <div className="absolute bottom-4 right-4 bg-white/90 p-3 rounded border border-slate-200 shadow-sm max-w-xs pointer-events-none">
        <p className="text-xs text-slate-500 font-medium mb-1">Sigma.js (WebGL)</p>
        <p className="text-[10px] text-slate-400 leading-tight">
          Rendering {data.nodes.length} nodes via WebGL. 
          Ideal for large-scale networks (1000+ nodes).
        </p>
      </div>
    </div>
  );
};

export default SigmaGraphView;