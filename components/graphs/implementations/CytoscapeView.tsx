import React, { useEffect, useRef, useState } from 'react';
import cytoscape from 'cytoscape';
import { GraphData, NodeType, GraphNode, GraphEdge } from '../../../types';
import { COLORS } from '../../../constants';
import { Focus, Network, GitCommitHorizontal, Share2, Users } from 'lucide-react';

interface CytoscapeViewProps {
  data: GraphData;
}

// ---------------------------------------------------------------------------
// 1. COMMUNITY DETECTION ALGORITHM (Greedy Label Propagation)
// ---------------------------------------------------------------------------
const detectCommunities = (nodes: GraphNode[], edges: GraphEdge[]) => {
  const communityMap = new Map<string, string>(); // NodeID -> CommunityID (CompanyID)
  
  // Step A: Seed Companies as distinct communities
  const companies = nodes.filter(n => n.type === NodeType.COMPANY);
  companies.forEach(c => communityMap.set(c.id, c.id));
  
  // Step B: Calculate connection weights for individuals
  const interactionTally = new Map<string, Map<string, number>>();
  
  edges.forEach(e => {
    // Check if endpoints are already assigned (Companies are assigned first)
    const sourceComm = communityMap.get(e.source);
    const targetComm = communityMap.get(e.target);
    
    // We strictly want to group Users by their dominant Company relationship first
    const recordInteraction = (user: string, company: string) => {
        if (!interactionTally.has(user)) interactionTally.set(user, new Map());
        const map = interactionTally.get(user)!;
        map.set(company, (map.get(company) || 0) + 1);
    }

    if (!sourceComm && targetComm) recordInteraction(e.source, targetComm);
    if (sourceComm && !targetComm) recordInteraction(e.target, sourceComm);
  });

  // Step C: Assign Users to the Community they interact with most (Greedy Modularity)
  interactionTally.forEach((tally, userId) => {
     let max = 0; 
     let bestCommunity = '';
     tally.forEach((count, companyId) => {
         // Add random noise to break ties randomly, preventing visual artifacts
         const weight = count + Math.random() * 0.1;
         if (weight > max) { max = weight; bestCommunity = companyId; }
     });
     if (bestCommunity) communityMap.set(userId, bestCommunity);
  });

  // Step D: Cleanup Orphans (Users connected only to other Users)
  // Assign them to the community of their most connected neighbor
  let changed = true;
  let iterations = 0;
  while(changed && iterations < 3) {
      changed = false;
      iterations++;
      nodes.forEach(n => {
          if (!communityMap.has(n.id) && n.type === NodeType.INDIVIDUAL) {
             const neighbors = edges.filter(e => e.source === n.id || e.target === n.id)
                                    .map(e => e.source === n.id ? e.target : e.source);
             
             const neighborCommunities = new Map<string, number>();
             neighbors.forEach(nid => {
                 const c = communityMap.get(nid);
                 if (c) neighborCommunities.set(c, (neighborCommunities.get(c) || 0) + 1);
             });
             
             // Find max
             let max = 0; let best = '';
             neighborCommunities.forEach((v, k) => { if(v > max){ max = v; best = k }});
             
             if (best) {
                 communityMap.set(n.id, best);
                 changed = true;
             }
          }
      });
  }
  
  return communityMap;
};

// ---------------------------------------------------------------------------
// 2. PHYSICS LAYOUT ENGINE (Organic Constellation)
// ---------------------------------------------------------------------------

// Helper: Vector Math
const distance = (p1: {x:number, y:number}, p2: {x:number, y:number}) => Math.sqrt(Math.pow(p1.x-p2.x, 2) + Math.pow(p1.y-p2.y, 2));

const runConstellationLayout = (
    nodes: GraphNode[], 
    edges: GraphEdge[], 
    communities: Map<string, string>
) => {
  const positions = new Map<string, { x: number, y: number }>();
  
  // Identify Hubs
  const hubs = nodes.filter(n => n.type === NodeType.COMPANY).map(n => n.id);
  const hubSet = new Set(hubs);

  // --- PHASE 1: MACRO LAYOUT (Hub Backbone) ---
  // Calculate traffic between hubs to determine attraction
  const hubTraffic = new Map<string, Map<string, number>>();
  edges.forEach(e => {
      const c1 = communities.get(e.source);
      const c2 = communities.get(e.target);
      if (c1 && c2 && c1 !== c2) {
          if (!hubTraffic.has(c1)) hubTraffic.set(c1, new Map());
          if (!hubTraffic.has(c2)) hubTraffic.set(c2, new Map());
          hubTraffic.get(c1)!.set(c2, (hubTraffic.get(c1)!.get(c2) || 0) + 1);
          hubTraffic.get(c2)!.set(c1, (hubTraffic.get(c2)!.get(c1) || 0) + 1);
      }
  });

  // Initialize Hubs in a circle
  const hubStates = new Map<string, { x: number, y: number, vx: number, vy: number }>();
  hubs.forEach((id, i) => {
      const angle = (i / hubs.length) * Math.PI * 2;
      const r = 350;
      hubStates.set(id, { 
          x: Math.cos(angle) * r, 
          y: Math.sin(angle) * r, 
          vx: 0, vy: 0 
      });
  });

  // Run Hub Physics
  for(let i=0; i<150; i++) {
      const alpha = 1 - (i / 150);
      
      hubs.forEach(h1 => {
          const s1 = hubStates.get(h1)!;
          
          // Repulsion (All hubs push apart)
          hubs.forEach(h2 => {
              if (h1 === h2) return;
              const s2 = hubStates.get(h2)!;
              const d = distance(s1, s2) || 1;
              const f = (100000 / (d * d)) * alpha; // Coulomb
              const dx = (s1.x - s2.x) / d;
              const dy = (s1.y - s2.y) / d;
              s1.vx += dx * f;
              s1.vy += dy * f;
          });

          // Attraction (Connected hubs pull together)
          const connections = hubTraffic.get(h1);
          if (connections) {
              connections.forEach((weight, h2) => {
                  const s2 = hubStates.get(h2)!;
                  const d = distance(s1, s2) || 1;
                  const f = (d * 0.005 * weight) * alpha; // Hooke
                  const dx = (s2.x - s1.x) / d;
                  const dy = (s2.y - s1.y) / d;
                  s1.vx += dx * f;
                  s1.vy += dy * f;
              });
          }

          // Center Gravity
          const dCenter = distance(s1, {x:0, y:0});
          s1.vx -= (s1.x / dCenter) * 0.5 * alpha;
          s1.vy -= (s1.y / dCenter) * 0.5 * alpha;
      });

      // Update
      hubs.forEach(h => {
          const s = hubStates.get(h)!;
          // Dampening
          s.vx *= 0.6; 
          s.vy *= 0.6;
          s.x += s.vx;
          s.y += s.vy;
      });
  }

  // Save Hub Positions
  hubStates.forEach((s, id) => positions.set(id, { x: s.x, y: s.y }));

  // --- PHASE 2: MICRO LAYOUT (Organic Clusters) ---
  // Place users around their community center
  const nodesByCommunity = new Map<string, string[]>();
  nodes.forEach(n => {
      if (n.type === NodeType.INDIVIDUAL) {
          const c = communities.get(n.id);
          if (c) {
              if (!nodesByCommunity.has(c)) nodesByCommunity.set(c, []);
              nodesByCommunity.get(c)!.push(n.id);
          }
      }
  });

  nodesByCommunity.forEach((userIds, commId) => {
      const center = positions.get(commId)!;
      const userStates = new Map<string, { x: number, y: number, vx: number, vy: number }>();
      
      // Init random cloud around center
      userIds.forEach(uid => {
          const angle = Math.random() * Math.PI * 2;
          const r = Math.random() * 50 + 20;
          userStates.set(uid, {
              x: center.x + Math.cos(angle) * r,
              y: center.y + Math.sin(angle) * r,
              vx: 0, vy: 0
          });
      });

      // Run Local Cluster Physics
      // We process only this cluster to be fast
      for(let i=0; i<40; i++) {
          const alpha = 1 - (i/40);
          
          userIds.forEach(u1 => {
              const s1 = userStates.get(u1)!;
              
              // 1. Attraction to Center (Strong)
              const dC = distance(s1, center);
              s1.vx -= ((s1.x - center.x) / dC) * 0.8 * alpha;
              s1.vy -= ((s1.y - center.y) / dC) * 0.8 * alpha;

              // 2. Repulsion from other users in cluster (Spacing)
              userIds.forEach(u2 => {
                  if (u1 === u2) return;
                  const s2 = userStates.get(u2)!;
                  const d = distance(s1, s2);
                  if (d < 30) { // Only repel if too close
                      const f = (150 / (d * d || 0.1)) * alpha;
                      const dx = (s1.x - s2.x) / d;
                      const dy = (s1.y - s2.y) / d;
                      s1.vx += dx * f;
                      s1.vy += dy * f;
                  }
              });
              
              // 3. (Optional) External Gravity
              // If we wanted users to drift towards other banks they deal with, 
              // we would add forces here. For now, keeping them clustered looks cleaner.
          });

          userIds.forEach(u => {
              const s = userStates.get(u)!;
              s.x += s.vx;
              s.y += s.vy;
              // Hard Dampening for stability
              s.vx *= 0.5;
              s.vy *= 0.5;
          });
      }

      userStates.forEach((s, id) => positions.set(id, { x: s.x, y: s.y }));
  });

  return positions;
};

// Helper: Bezier control points for bundling
const calculateBezierParams = (
  x1: number, y1: number, 
  x2: number, y2: number, 
  cx: number, cy: number
) => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.sqrt(dx * dx + dy * dy);

  if (dist === 0) return { w: 0.5, d: 0 };

  const sx = cx - x1;
  const sy = cy - y1;

  const dot = sx * dx + sy * dy;
  const projLen = dot / dist;
  const w = projLen / dist;

  const cross = sx * dy - sy * dx;
  const d = cross / dist;

  return { w, d: -d }; 
};

const CytoscapeView: React.FC<CytoscapeViewProps> = ({ data }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const cyRef = useRef<cytoscape.Core | null>(null);
  const [enableBundling, setEnableBundling] = useState(true);

  useEffect(() => {
    if (!containerRef.current) return;

    // 1. DATA PROCESSING
    // Run Community Detection
    const communities = detectCommunities(data.nodes, data.edges);
    
    // Count population for visual sizing
    const communityCounts = new Map<string, number>();
    communities.forEach(c => communityCounts.set(c, (communityCounts.get(c) || 0) + 1));

    // 2. LAYOUT SIMULATION
    // Run the organic layout engine
    const finalPositions = runConstellationLayout(data.nodes, data.edges, communities);

    // 3. EDGE STYLING & BUNDLING
    const cyEdges = data.edges.map(edge => {
        const sPos = finalPositions.get(edge.source) || { x: 0, y: 0 };
        const tPos = finalPositions.get(edge.target) || { x: 0, y: 0 };

        let curveStyle = 'haystack';
        let cpDist = 0;
        let cpWeight = 0.5;
        let opacity = 0.1;
        let width = 1;

        if (enableBundling) {
            const c1 = communities.get(edge.source);
            const c2 = communities.get(edge.target);

            // If nodes are in different communities, bundle the edge through the midpoint of their Hubs
            if (c1 && c2 && c1 !== c2) {
                curveStyle = 'unbundled-bezier';
                
                const hub1Pos = finalPositions.get(c1)!;
                const hub2Pos = finalPositions.get(c2)!;
                
                // Control point is mid-point of the two Hubs
                // This creates "Highways" between clusters
                const midX = (hub1Pos.x + hub2Pos.x) / 2;
                const midY = (hub1Pos.y + hub2Pos.y) / 2;
                
                const { w, d } = calculateBezierParams(sPos.x, sPos.y, tPos.x, tPos.y, midX, midY);
                
                cpWeight = w;
                cpDist = d;
                opacity = 0.06; // Faint highways
                width = 2;
            } else {
                // Intra-community edges
                curveStyle = 'bezier';
                opacity = 0.15;
            }
        }

        return {
            data: { 
                id: edge.id, 
                source: edge.source, 
                target: edge.target 
            },
            style: {
                'curve-style': curveStyle,
                'control-point-distances': cpDist,
                'control-point-weights': cpWeight,
                'opacity': opacity,
                'width': width
            }
        };
    });

    // 4. NODES
    const cyNodes = data.nodes.map(n => {
        const isCompany = n.type === NodeType.COMPANY;
        const pop = communityCounts.get(n.id) || 0;
        const size = isCompany 
            ? 30 + Math.log(pop + 1) * 8 // Logarithmic scaling for hubs
            : 8;
        
        return {
            data: { id: n.id, label: n.label, type: n.type, size },
            position: finalPositions.get(n.id) || { x: 0, y: 0 },
            classes: isCompany ? 'company' : 'individual'
        };
    });

    // 5. CYTOSCAPE INIT
    cyRef.current = cytoscape({
      container: containerRef.current,
      elements: [...cyNodes, ...cyEdges],
      layout: { name: 'preset' }, // Positions are pre-calculated by our physics engine
      minZoom: 0.1,
      maxZoom: 3,
      wheelSensitivity: 0.2,
      style: [
        {
          selector: 'node',
          style: {
            'font-family': 'Inter',
            'label': 'data(label)',
            'color': '#64748b',
            'text-valign': 'center',
            'text-halign': 'center',
            'font-size': 0, // Hidden at zoom out
            'min-zoomed-font-size': 14,
            'background-color': '#cbd5e1'
          }
        },
        {
          selector: '.company',
          style: {
            'background-color': COLORS.company,
            'width': 'data(size)',
            'height': 'data(size)',
            'border-width': 0,
            'shadow-blur': 15, // Glow effect
            'shadow-color': COLORS.company,
            'shadow-opacity': 0.4,
            'color': '#1e293b',
            'font-weight': 700,
            'text-valign': 'top',
            'text-margin-y': -10,
            'z-index': 10
          }
        },
        {
          selector: '.individual',
          style: {
            'background-color': COLORS.individual,
            'width': 6,
            'height': 6,
            'border-width': 1,
            'border-color': '#fff',
            'z-index': 5
          }
        },
        {
          selector: 'edge',
          style: {
            'width': 1.5,
            'line-color': COLORS.edge,
            'z-index': 1
          }
        },
        // Hover/Interaction States
        {
            selector: '.highlighted-node',
            style: {
                'border-color': COLORS.highlight,
                'border-width': 3,
                'font-size': 12,
                'z-index': 999,
                'opacity': 1,
                'shadow-blur': 0
            }
        },
        {
            selector: '.highlighted-edge',
            style: {
                'line-color': COLORS.highlight,
                'width': 2,
                'opacity': 0.8,
                'z-index': 998,
                'curve-style': 'bezier'
            }
        },
        {
            selector: '.faded',
            style: {
                'opacity': 0.05,
                'label': ''
            }
        }
      ] as any
    });

    const cy = cyRef.current;

    cy.on('mouseover', 'node', (e) => {
        const node = e.target;
        const edges = node.connectedEdges();
        const neighbors = edges.connectedNodes();

        cy.elements().addClass('faded');
        node.removeClass('faded').addClass('highlighted-node');
        edges.removeClass('faded').addClass('highlighted-edge');
        neighbors.removeClass('faded').addClass('highlighted-node');
    });

    cy.on('mouseout', 'node', () => {
        cy.elements().removeClass('faded highlighted-node highlighted-edge');
    });

    cy.fit(undefined, 80);

    return () => {
      if (cyRef.current) cyRef.current.destroy();
    };
  }, [data, enableBundling]);

  return (
    <div className="w-full h-full relative bg-slate-50">
        <div ref={containerRef} className="w-full h-full" />

        <div className="absolute top-4 right-4 flex flex-col gap-2">
            <button 
                onClick={() => setEnableBundling(!enableBundling)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium shadow-sm border transition-all ${
                    enableBundling 
                    ? 'bg-indigo-600 text-white border-indigo-700 shadow-indigo-200' 
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
            >
                {enableBundling ? <GitCommitHorizontal size={14} /> : <Share2 size={14} />}
                {enableBundling ? 'Bundle Networks' : 'Direct Links'}
            </button>
        </div>

        <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm p-4 rounded-xl border border-slate-200 shadow-lg max-w-xs pointer-events-none">
             <h4 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-2">
                <Network size={16} className="text-indigo-500"/> 
                Community Constellation
             </h4>
             <div className="space-y-2 text-xs text-slate-600">
                <p>
                    <span className="font-semibold text-slate-800">Algorithm:</span> 
                    Greedy Label Propagation detects communities based on transaction volume.
                </p>
                <p>
                    <span className="font-semibold text-slate-800">Layout:</span> 
                    <span className="inline-flex items-center ml-1"><Users size={10} className="mr-1"/> Organic Packing</span> 
                    simulates natural clusters, while highway bundling reveals macro-economic traffic.
                </p>
             </div>
        </div>
    </div>
  );
};

export default CytoscapeView;