import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { GraphData, NodeType } from '../../../types';
import { COLORS } from '../../../constants';

interface D3GraphViewProps {
  data: GraphData;
}

const D3GraphView: React.FC<D3GraphViewProps> = ({ data }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!svgRef.current || !wrapperRef.current) return;

    const width = wrapperRef.current.clientWidth;
    const height = wrapperRef.current.clientHeight;

    // Clear previous
    d3.select(svgRef.current).selectAll("*").remove();

    // Clone data to prevent mutation of prop
    const nodes = data.nodes.map(d => ({ ...d }));
    const links = data.edges.map(d => ({ ...d }));

    const svg = d3.select(svgRef.current)
      .attr("viewBox", [0, 0, width, height])
      .style("font-family", "Inter, sans-serif");

    // Add container for zoom
    const g = svg.append("g");

    // Zoom behavior
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 4])
      .on("zoom", (event) => {
        g.attr("transform", event.transform);
      });

    svg.call(zoom);

    // Simulation
    const simulation = d3.forceSimulation(nodes as any)
      .force("link", d3.forceLink(links).id((d: any) => d.id).distance(80))
      .force("charge", d3.forceManyBody().strength(-100))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collide", d3.forceCollide().radius((d: any) => d.type === NodeType.COMPANY ? 25 : 15));

    // Draw Links
    const link = g.append("g")
      .attr("stroke", COLORS.edge)
      .attr("stroke-opacity", 0.6)
      .selectAll("line")
      .data(links)
      .join("line")
      .attr("stroke-width", 1);

    // Draw Nodes Group
    const node = g.append("g")
      .selectAll(".node")
      .data(nodes)
      .join("g")
      .attr("class", "node")
      .call(drag(simulation));

    // Draw Node Shapes
    node.each(function(d: any) {
        const el = d3.select(this);
        const color = d.type === NodeType.COMPANY ? COLORS.company : COLORS.individual;
        
        if (d.type === NodeType.COMPANY) {
            el.append("rect")
              .attr("width", 24)
              .attr("height", 24)
              .attr("x", -12)
              .attr("y", -12)
              .attr("fill", color)
              .attr("rx", 4);
        } else {
            el.append("circle")
              .attr("r", 8)
              .attr("fill", color);
        }

        // Add white border
        el.selectAll("rect, circle")
          .attr("stroke", "#fff")
          .attr("stroke-width", 1.5);
    });

    // Labels
    const labels = g.append("g")
      .attr("class", "labels")
      .selectAll("text")
      .data(nodes)
      .join("text")
      .text((d: any) => d.label)
      .attr("font-size", 10)
      .attr("dx", 12)
      .attr("dy", 4)
      .attr("fill", "#475569")
      .style("pointer-events", "none")
      .style("opacity", 0); // Initially hidden

    // Show labels on hover or zoom
    svg.on("dblclick.zoom", null); // Disable dblclick zoom to allow other interactions if needed

    // Simulation Tick
    simulation.on("tick", () => {
      link
        .attr("x1", (d: any) => d.source.x)
        .attr("y1", (d: any) => d.source.y)
        .attr("x2", (d: any) => d.target.x)
        .attr("y2", (d: any) => d.target.y);

      node
        .attr("transform", (d: any) => `translate(${d.x},${d.y})`);
        
      labels
         .attr("x", (d: any) => d.x)
         .attr("y", (d: any) => d.y);
    });

    // Zoom event listener to toggle labels
    zoom.on("zoom", (event) => {
        g.attr("transform", event.transform);
        if (event.transform.k > 1.2) {
            labels.transition().duration(200).style("opacity", 1);
        } else {
            labels.transition().duration(200).style("opacity", 0);
        }
    });

    // Drag implementation
    function drag(simulation: d3.Simulation<d3.SimulationNodeDatum, undefined>) {
      function dragstarted(event: any) {
        if (!event.active) simulation.alphaTarget(0.3).restart();
        event.subject.fx = event.subject.x;
        event.subject.fy = event.subject.y;
        d3.select(this).select("rect, circle").attr("stroke", COLORS.highlight).attr("stroke-width", 3);
      }

      function dragged(event: any) {
        event.subject.fx = event.x;
        event.subject.fy = event.y;
      }

      function dragended(event: any) {
        if (!event.active) simulation.alphaTarget(0);
        event.subject.fx = null;
        event.subject.fy = null;
        d3.select(this).select("rect, circle").attr("stroke", "#fff").attr("stroke-width", 1.5);
      }

      return d3.drag()
        .on("start", dragstarted)
        .on("drag", dragged)
        .on("end", dragended);
    }

    return () => {
        simulation.stop();
    };
  }, [data]);

  return (
    <div ref={wrapperRef} className="w-full h-full bg-white relative">
      <svg ref={svgRef} className="w-full h-full block cursor-move"></svg>
      <div className="absolute bottom-4 right-4 bg-white/90 p-3 rounded border border-slate-200 shadow-sm max-w-xs">
          <p className="text-xs text-slate-500 font-medium mb-1">Custom D3 Implementation</p>
          <p className="text-[10px] text-slate-400 leading-tight">
              Implementing raw D3.js offers maximum flexibility compared to wrapper libraries. 
              Zoom in to see labels. Drag nodes to interact.
          </p>
      </div>
    </div>
  );
};

export default D3GraphView;