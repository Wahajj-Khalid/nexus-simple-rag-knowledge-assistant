import React, { useRef, useEffect, useState } from 'react';

interface CitationSource {
  citation_id: number;
  filename: string;
  score: number;
  text_snippet: string;
}

interface Vector3DProps {
  topSimilarity: number;
  citations?: CitationSource[];
}

export const vectorColors = ['#10b981', '#38bdf8', '#c084fc', '#f59e0b'];

export const Vector3DGraph: React.FC<Vector3DProps> = ({ topSimilarity, citations = [] }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [canvasWidth, setCanvasWidth] = useState(340);
  const [rotX, setRotX] = useState(25);
  const [rotY, setRotY] = useState(45);
  const [selectedSourceIdx, setSelectedSourceIdx] = useState<number | 'all'>('all');
  
  const isDraggingRef = useRef(false);
  const lastMouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        const w = containerRef.current.clientWidth;
        setCanvasWidth(Math.max(220, Math.min(420, w - 16)));
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const cx = width / 2;
    const cy = height / 2;
    const scale = Math.min(100, width * 0.25);

    const project = (x: number, y: number, z: number) => {
      const radY = (rotY * Math.PI) / 180;
      const x1 = x * Math.cos(radY) - z * Math.sin(radY);
      const z1 = x * Math.sin(radY) + z * Math.cos(radY);

      const radX = (rotX * Math.PI) / 180;
      const y1 = y * Math.cos(radX) - z1 * Math.sin(radX);
      const z2 = y * Math.sin(radX) + z1 * Math.cos(radX);

      const dist = 400;
      const fov = dist / (dist + z2);
      return {
        px: cx + x1 * scale * fov,
        py: cy - y1 * scale * fov,
      };
    };

    ctx.clearRect(0, 0, width, height);

    // 3D Axes
    const origin = project(0, 0, 0);
    const xAxis = project(1.2, 0, 0);
    const yAxis = project(0, 1.2, 0);
    const zAxis = project(0, 0, 1.2);

    ctx.lineWidth = 1;
    ctx.setLineDash([2, 2]);

    ctx.strokeStyle = '#64748b';
    ctx.beginPath();
    ctx.moveTo(origin.px, origin.py);
    ctx.lineTo(xAxis.px, xAxis.py);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(origin.px, origin.py);
    ctx.lineTo(yAxis.px, yAxis.py);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(origin.px, origin.py);
    ctx.lineTo(zAxis.px, zAxis.py);
    ctx.stroke();

    ctx.setLineDash([]);

    const drawArrow = (vec: { x: number; y: number; z: number }, color: string, label: string) => {
      const head = project(vec.x, vec.y, vec.z);

      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 2.5;

      ctx.beginPath();
      ctx.moveTo(origin.px, origin.py);
      ctx.lineTo(head.px, head.py);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(head.px, head.py, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = '10px monospace';
      ctx.fillText(label, head.px + 6, head.py - 4);
    };

    // Red Query Vector Arrow
    const queryVec = { x: 0.8, y: 0.8, z: 0.2 };
    drawArrow(queryVec, '#ef4444', 'Query');

    // Render Source Vector Arrows
    citations.forEach((cit, idx) => {
      if (selectedSourceIdx !== 'all' && selectedSourceIdx !== idx) return;

      const score = cit.score || topSimilarity;
      const angleRad = Math.acos(Math.max(-1.0, Math.min(1.0, score)));

      const offsetOffsets = [
        { z: 0.2, xMult: 1.0, yMult: 1.0 },
        { z: -0.4, xMult: 0.9, yMult: 1.1 },
        { z: 0.5, xMult: 1.1, yMult: 0.8 },
        { z: -0.6, xMult: 0.8, yMult: 0.9 },
      ];

      const off = offsetOffsets[idx % offsetOffsets.length];
      const sourceVec = {
        x: (queryVec.x * Math.cos(angleRad) - queryVec.y * Math.sin(angleRad)) * off.xMult,
        y: (queryVec.x * Math.sin(angleRad) + queryVec.y * Math.cos(angleRad)) * off.yMult,
        z: off.z,
      };

      const color = vectorColors[idx % vectorColors.length];
      drawArrow(sourceVec, color, `Src [${cit.citation_id}]`);
    });

  }, [rotX, rotY, topSimilarity, citations, selectedSourceIdx, canvasWidth]);

  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true;
    lastMouseRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - lastMouseRef.current.x;
    const dy = e.clientY - lastMouseRef.current.y;

    setRotY((prev) => prev + dx * 0.5);
    setRotX((prev) => Math.max(-80, Math.min(80, prev - dy * 0.5)));

    lastMouseRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  const getSourceBtnStyle = (idx: number) => {
    const isSelected = selectedSourceIdx === idx;
    if (idx % 4 === 0) {
      return isSelected
        ? 'bg-emerald-100 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-400 font-bold shadow-sm'
        : 'bg-slate-100 dark:bg-[#20222c] border border-slate-300 dark:border-[#2a2c3a] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#282a38]';
    } else if (idx % 4 === 1) {
      return isSelected
        ? 'bg-sky-100 dark:bg-sky-950/50 border border-sky-300 dark:border-sky-700 text-sky-800 dark:text-sky-400 font-bold shadow-sm'
        : 'bg-slate-100 dark:bg-[#20222c] border border-slate-300 dark:border-[#2a2c3a] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#282a38]';
    } else if (idx % 4 === 2) {
      return isSelected
        ? 'bg-purple-100 dark:bg-purple-950/50 border border-purple-300 dark:border-purple-700 text-purple-800 dark:text-purple-400 font-bold shadow-sm'
        : 'bg-slate-100 dark:bg-[#20222c] border border-slate-300 dark:border-[#2a2c3a] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#282a38]';
    } else {
      return isSelected
        ? 'bg-amber-100 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-400 font-bold shadow-sm'
        : 'bg-slate-100 dark:bg-[#20222c] border border-slate-300 dark:border-[#2a2c3a] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#282a38]';
    }
  };

  return (
    <div ref={containerRef} className="flex flex-col items-center space-y-3 w-full max-w-full overflow-hidden">
      {citations.length > 0 && (
        <div className="flex flex-wrap gap-1.5 justify-center max-w-full">
          <button
            type="button"
            onClick={() => setSelectedSourceIdx('all')}
            className={`text-[10px] sm:text-[11px] px-3 py-1 rounded-xl font-bold transition shadow-sm border ${
              selectedSourceIdx === 'all'
                ? 'bg-slate-200 dark:bg-[#282a38] border-slate-400 dark:border-slate-600 text-slate-900 dark:text-white'
                : 'bg-slate-100 dark:bg-[#20222c] border-slate-300 dark:border-[#2a2c3a] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#282a38]'
            }`}
          >
            Show All ({citations.length})
          </button>
          {citations.map((c, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setSelectedSourceIdx(idx)}
              className={`text-[10px] sm:text-[11px] px-3 py-1 rounded-xl font-bold transition shadow-sm ${getSourceBtnStyle(idx)}`}
            >
              Query vs Src [{c.citation_id}]
            </button>
          ))}
        </div>
      )}

      <div 
        className="relative w-full max-w-full bg-slate-100 dark:bg-[#121318] border border-slate-300 dark:border-[#2a2c3a] rounded-2xl overflow-hidden cursor-grab active:cursor-grabbing shadow-inner flex justify-center"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <canvas ref={canvasRef} width={canvasWidth} height={220} className="block max-w-full" />
        <div className="absolute bottom-1.5 left-2.5 text-[9px] font-mono text-slate-500 pointer-events-none">
          Click and drag to orbit 3D camera
        </div>
      </div>
    </div>
  );
};