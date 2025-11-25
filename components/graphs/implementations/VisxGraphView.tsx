import React, { useMemo, useState, useEffect, useRef } from 'react';
import { Group } from '@visx/group';
import { Zoom } from '@visx/zoom';
import * as d3 from 'd3';
import { GraphData, NodeType } from '../../../types';
import { COLORS } from '../../../constants';

interface VisxGraphViewProps {
  data: GraphData;
}

// Custom hook for responsive sizing to replace ParentSize class component
function useParentSize() {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (!ref.current) return;
    
    const observer = new ResizeObserver((entries) => {
      if (entries[0]) {
        const { width, height } = entries[0].contentRect;
        setSize({ width, height });
      }
    });

    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return { ref, width: size.width, height: size.height };
}

const GraphContent = ({ 
  width, 
  height, 
  data 
}: { 
  width: number; 
  height: number; 
  data: GraphData; 
}) => {
  // State for simulation nodes/links
  const [nodes, setNodes] = useState<any[]>([]);
  const [links, setLinks] = useState<any[]>([]);

  // Initialize Simulation
  useEffect(() => {
    const nodesCopy = data.nodes.map(n => ({ ...n }));
    const linksCopy = data.edges.map(e => ({ ...e }));

    const simulation = d3.forceSimulation(nodesCopy as any)
      .force('link', d3.forceLink(linksCopy).id((d: any) => d.id).distance(80))
      .force('charge', d3.forceManyBody().strength(-100))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collide', d3.forceCollide().radius(20));

    simulation.on('tick', () => {
      setNodes([...simulation.nodes()]);
      // @ts-ignore - d3 modifies links in place adding x,y coordinates
      setLinks([...simulation.force('link').links()]);
    });

    return () => simulation.stop();
  }, [width, height, data]);

  return (
    <Zoom width={width} height={height} scaleXMin={0.1} scaleXMax={4}>
      {(zoom) => (
        <div className="relative w-full h-full cursor-move">
          <svg
            width={width}
            height={height}
            className="block touch-none"
            ref={zoom.containerRef}
          >
            <rect width={width} height={height} fill="#f8fafc" rx={14} />
            <Group transform={zoom.toString()}>
              {/* Edges */}
              {links.map((link, i) => (
                <line
                  key={`link-${i}`}
                  x1={link.source.x}
                  y1={link.source.y}
                  x2={link.target.x}
                  y2={link.target.y}
                  stroke={COLORS.edge}
                  strokeWidth={1}
                  strokeOpacity={0.6}
                />
              ))}

              {/* Nodes */}
              {nodes.map((node, i) => {
                const isCompany = node.type === NodeType.COMPANY;
                const r = isCompany ? 12 : 6;
                const fill = isCompany ? COLORS.company : COLORS.individual;
                
                return (
                  <Group key={`node-${node.id}`} top={node.y} left={node.x}>
                    <circle
                      r={r}
                      fill={fill}
                      stroke="#fff"
                      strokeWidth={2}
                    />
                    {/* Simple Label for Demo */}
                    {zoom.transformMatrix.scaleX > 1.2 && (
                      <text
                        dy={r + 12}
                        fontSize={10}
                        textAnchor="middle"
                        fill="#475569"
                        className="pointer-events-none select-none font-sans"
                      >
                        {node.label}
                      </text>
                    )}
                  </Group>
                );
              })}
            </Group>
          </svg>
        </div>
      )}
    </Zoom>
  );
};

const VisxGraphView: React.FC<VisxGraphViewProps> = ({ data }) => {
  const { ref, width, height } = useParentSize();

  return (
    <div ref={ref} className="w-full h-full bg-slate-50">
      {width > 0 && height > 0 && (
        <GraphContent width={width} height={height} data={data} />
      )}
    </div>
  );
};

export default VisxGraphView;