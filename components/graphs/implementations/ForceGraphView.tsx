import React, { useCallback, useMemo } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import { GraphData, NodeType } from '../../../types';
import { COLORS } from '../../../constants';

interface ForceGraphViewProps {
  data: GraphData;
}

const ForceGraphView: React.FC<ForceGraphViewProps> = ({ data }) => {
  // Transform data for Force Graph (it mutates objects, so we clone strictly needed fields)
  const graphData = useMemo(() => ({
    nodes: data.nodes.map(n => ({ ...n })),
    links: data.edges.map(e => ({ ...e }))
  }), [data]);

  const paintNode = useCallback((node: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
    const { x, y, type } = node;
    const size = type === NodeType.COMPANY ? 6 : 4;
    
    // Draw Circle
    ctx.beginPath();
    ctx.arc(x, y, size, 0, 2 * Math.PI, false);
    ctx.fillStyle = type === NodeType.COMPANY ? COLORS.company : COLORS.individual;
    ctx.fill();
    
    // Highlight border
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5 / globalScale;
    ctx.stroke();

    // Draw Label on hover or high zoom
    if (globalScale > 1.5) {
      const label = node.label;
      const fontSize = 12 / globalScale;
      ctx.font = `${fontSize}px Inter`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#334155';
      ctx.fillText(label, x, y + size + (4 / globalScale));
    }
    
    // Draw Icon (Simplified as shapes for canvas performance)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    if (type === NodeType.COMPANY) {
       // Little building square
       const s = size * 0.5;
       ctx.fillRect(x - s/2, y - s/2, s, s);
    } else {
       // User dot
       ctx.beginPath();
       ctx.arc(x, y, size * 0.3, 0, 2 * Math.PI, false);
       ctx.fill();
    }

  }, []);

  return (
    <div className="w-full h-full bg-white">
      <ForceGraph2D
        graphData={graphData}
        nodeLabel="label"
        nodeCanvasObject={paintNode}
        linkColor={() => COLORS.edge}
        linkWidth={1}
        linkDirectionalParticles={1}
        linkDirectionalParticleWidth={2}
        linkDirectionalParticleSpeed={0.005}
        backgroundColor="#ffffff"
        height={window.innerHeight} // Ideally use a resize observer, simplified for prompt
      />
    </div>
  );
};

export default ForceGraphView;