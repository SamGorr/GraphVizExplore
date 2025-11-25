import React, { useEffect, useRef } from 'react';
import { Network } from 'vis-network';
import { DataSet } from 'vis-data';
import { GraphData, NodeType } from '../../../types';
import { COLORS } from '../../../constants';

interface VisNetworkViewProps {
  data: GraphData;
}

const VisNetworkView: React.FC<VisNetworkViewProps> = ({ data }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const networkRef = useRef<Network | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Transform nodes
    const nodesArray = data.nodes.map(n => ({
      id: n.id,
      label: n.label,
      shape: n.type === NodeType.COMPANY ? 'box' : 'dot',
      color: {
        background: n.type === NodeType.COMPANY ? COLORS.company : COLORS.individual,
        border: '#ffffff',
        highlight: {
          background: COLORS.highlight,
          border: '#ffffff'
        }
      },
      font: { color: '#334155', face: 'Inter', size: 12 },
      borderWidth: 2,
      size: n.type === NodeType.COMPANY ? 20 : 10,
      margin: { top: 10, right: 10, bottom: 10, left: 10 }
    }));

    // Transform edges
    const edgesArray = data.edges.map(e => ({
      id: e.id,
      from: e.source,
      to: e.target,
      color: { color: COLORS.edge },
      width: 1,
      arrows: 'to'
    }));

    // Explicitly create DataSets
    // This requires vis-data and vis-network to share the same vis-util dependency
    const nodes = new DataSet(nodesArray);
    const edges = new DataSet(edgesArray);

    const options = {
      nodes: {
        shadow: { enabled: true, color: 'rgba(0,0,0,0.1)', size: 5, x: 2, y: 2 }
      },
      edges: {
        smooth: {
          enabled: true,
          type: 'continuous',
          forceDirection: 'none',
          roundness: 0.5
        }
      },
      physics: {
        enabled: true,
        barnesHut: {
          gravitationalConstant: -2000,
          centralGravity: 0.3,
          springLength: 95,
          springConstant: 0.04,
          damping: 0.09,
          avoidOverlap: 0.1
        },
        stabilization: {
          iterations: 1000,
          fit: true
        }
      },
      interaction: {
        hover: true,
        tooltipDelay: 200,
        hideEdgesOnDrag: true
      },
      layout: {
        randomSeed: 42
      }
    };

    // Initialize Network
    try {
        if (containerRef.current) {
            networkRef.current = new Network(containerRef.current, { nodes, edges }, options);
        }
    } catch (err) {
        console.error("Failed to initialize Vis Network:", err);
    }

    return () => {
      if (networkRef.current) {
        networkRef.current.destroy();
        networkRef.current = null;
      }
    };
  }, [data]);

  return (
    <div className="w-full h-full relative bg-slate-50">
       <div ref={containerRef} className="w-full h-full" />
       <div className="absolute bottom-4 right-4 bg-white/80 p-2 rounded shadow-sm text-xs text-slate-500 pointer-events-none">
          Powered by Vis.js
       </div>
    </div>
  );
};

export default VisNetworkView;