import React, { useMemo, useEffect } from 'react';
import ReactFlow, { 
  Background, 
  Controls, 
  MiniMap, 
  useNodesState, 
  useEdgesState,
  Node,
  Edge,
  MarkerType,
  Handle,
  Position,
  useReactFlow,
  ReactFlowProvider
} from 'reactflow';
import * as d3 from 'd3';
import { GraphData, NodeType } from '../../../types';
import { COLORS } from '../../../constants';
import { Building2, User } from 'lucide-react';

interface ReactFlowViewProps {
  data: GraphData;
}

// Custom Node Component with Handles
const CustomNode = ({ data }: { data: any }) => {
  const isCompany = data.type === NodeType.COMPANY;
  const color = isCompany ? COLORS.company : COLORS.individual;

  return (
    <div 
      className="shadow-md rounded-full flex items-center justify-center border-2 border-white transition-transform hover:scale-110 relative"
      style={{ 
        width: isCompany ? 48 : 32, // Slightly larger for better visibility with new layout
        height: isCompany ? 48 : 32, 
        backgroundColor: color,
      }}
    >
      {/* Handles are required for edges to connect, even if invisible */}
      <Handle 
        type="target" 
        position={Position.Top} 
        style={{ visibility: 'hidden', top: '50%', left: '50%' }} 
      />
      <Handle 
        type="source" 
        position={Position.Bottom} 
        style={{ visibility: 'hidden', top: '50%', left: '50%' }} 
      />

      {isCompany ? <Building2 size={20} className="text-white" /> : <User size={16} className="text-white" />}
      
      {/* Label */}
      <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-[10px] text-slate-600 whitespace-nowrap font-medium bg-white/80 px-2 py-0.5 rounded-full border border-slate-100 pointer-events-none shadow-sm">
        {data.label}
      </div>
    </div>
  );
};

const nodeTypes = { custom: CustomNode };

const ForceLayout = ({ data }: { data: GraphData }) => {
  const { fitView } = useReactFlow();

  const { initialNodes, initialEdges } = useMemo(() => {
    // Initialize nodes with random positions to help the simulation start
    const nodes: Node[] = data.nodes.map((node) => ({
      id: node.id,
      type: 'custom',
      position: {
        x: Math.random() * 1000, // Start with a wider spread
        y: Math.random() * 1000,
      },
      data: { label: node.label, type: node.type, balance: node.balance },
    }));

    const edges: Edge[] = data.edges.map((edge) => ({
      id: edge.id,
      source: edge.source,
      target: edge.target,
      type: 'default',
      animated: false,
      style: { stroke: COLORS.edge, strokeWidth: 1 },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: COLORS.edge,
        width: 12,
        height: 12,
      },
    }));

    return { initialNodes: nodes, initialEdges: edges };
  }, [data]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // D3 Force Simulation Effect
  useEffect(() => {
    // Create fresh objects for D3 to mutate, decoupled from React Flow state
    const simulationNodes = nodes.map((n) => ({
      id: n.id,
      x: n.position.x,
      y: n.position.y,
      ...n.data
    }));

    const simulationLinks = edges.map((e) => ({
      source: e.source,
      target: e.target
    }));

    // Enhanced Physics Engine
    const simulation = d3.forceSimulation(simulationNodes as any)
      // 1. Charge: Strong repulsion to unravel hairballs. Companies repel more to create hubs.
      .force("charge", d3.forceManyBody()
          .strength((d: any) => d.type === NodeType.COMPANY ? -2500 : -800)
          .distanceMax(1500)
      )
      // 2. Links: Longer, looser links allow the structure to breathe
      .force("link", d3.forceLink(simulationLinks)
          .id((d: any) => d.id)
          .distance(180)
          .strength(0.3) 
      )
      // 3. Center: Keep the graph grounded
      .force("center", d3.forceCenter(0, 0).strength(0.1))
      // 4. Collision: STRICT collision to prevent overlaps
      .force("collide", d3.forceCollide()
          .radius((d: any) => d.type === NodeType.COMPANY ? 80 : 40)
          .strength(0.9)
      )
      // 5. Radial: Subtle structural force to organize Companies (Hubs) centrally and Users peripherally
      .force("radial", d3.forceRadial(
          (d: any) => d.type === NodeType.COMPANY ? 0 : 800, 
          0, 
          0
      ).strength(0.1))
      .alphaDecay(0.02) // Slower decay = runs longer = better convergence
      .on("tick", () => {
        setNodes((nds) => {
          return nds.map((node) => {
            const d3Node = simulationNodes.find((n) => n.id === node.id);
            if (d3Node && (d3Node.x !== node.position.x || d3Node.y !== node.position.y)) {
              return {
                ...node,
                position: {
                  x: d3Node.x || 0,
                  y: d3Node.y || 0,
                },
              };
            }
            return node;
          });
        });
      });

    return () => {
      simulation.stop();
    };
  }, [data]); 

  // Initial fit view with delay to allow simulation to expand
  useEffect(() => {
     const timer = setTimeout(() => {
         fitView({ duration: 1500, padding: 0.2 });
     }, 800);
     return () => clearTimeout(timer);
  }, [fitView]);

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      nodeTypes={nodeTypes}
      minZoom={0.05}
      maxZoom={2}
      fitView
      proOptions={{ hideAttribution: true }}
    >
      <Background color="#cbd5e1" gap={40} size={1} />
      <Controls />
      <MiniMap 
          nodeColor={(n) => {
              return n.data.type === NodeType.COMPANY ? COLORS.company : COLORS.individual;
          }}
          style={{ border: '1px solid #e2e8f0' }} 
          zoomable 
          pannable
      />
    </ReactFlow>
  );
};

const ReactFlowView: React.FC<ReactFlowViewProps> = ({ data }) => {
    return (
        <div className="w-full h-full bg-slate-50">
            <ReactFlowProvider>
                <ForceLayout data={data} />
            </ReactFlowProvider>
        </div>
    );
}

export default ReactFlowView;