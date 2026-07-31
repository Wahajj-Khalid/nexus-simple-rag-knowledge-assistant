import React from 'react';

interface LogoProps {
  className?: string;
  isThinking?: boolean;
}

export const NexusLogo: React.FC<LogoProps> = ({ className = "w-10 h-5", isThinking = false }) => {
  return (
    <svg 
      className={`nexus-logo-svg ${className} ${isThinking ? 'animate-spin' : ''}`} 
      viewBox="0 0 120 60" 
      xmlns="http://www.w3.org/2000/svg"
    >
      <g className="animate-plate-shuffle">
        <path className="stroke-black dark:stroke-white opacity-95" d="M 25 18 L 60 8 L 95 18 L 60 28 Z" fill="none" strokeWidth="2.2"/>
        <path className="stroke-black dark:stroke-white opacity-80" d="M 25 30 L 60 20 L 95 30 L 60 40 Z" fill="none" strokeWidth="2.2"/>
        <path className="stroke-black dark:stroke-white opacity-65" d="M 25 42 L 60 32 L 95 42 L 60 52 Z" fill="none" strokeWidth="2.2"/>
      </g>
      <g>
        <circle cx="60" cy="30" r="5" className="fill-red-500 animate-core-pulse" />
        <circle cx="60" cy="30" r="13" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 2" className="text-slate-400 dark:text-slate-500 opacity-80"/>
      </g>
    </svg>
  );
};