import React from 'react';

interface TooltipProps {
  x: number;
  y: number;
  content: React.ReactNode;
  visible: boolean;
}

export const Tooltip: React.FC<TooltipProps> = ({ x, y, content, visible }) => {
  if (!visible) return null;

  return (
    <div
      className="fixed pointer-events-none z-50 px-3 py-2 bg-slate-900 text-white text-xs rounded shadow-xl"
      style={{
        left: x + 10,
        top: y + 10,
      }}
    >
      {content}
    </div>
  );
};