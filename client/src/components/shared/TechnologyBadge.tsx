import React from 'react';
import { cn } from '../../lib/helpers';

interface TechnologyBadgeProps {
  name: string;
  emoji?: string;
  color?: string;
  className?: string;
}

export function TechnologyBadge({ name, emoji, color, className }: TechnologyBadgeProps) {
  return (
    <div 
      className={cn("inline-flex items-center gap-1.5 px-2 py-1 rounded bg-surface-800 border border-border-color text-xs font-medium", className)}
    >
      {emoji && <span>{emoji}</span>}
      <span>{name}</span>
      {color && <span className="w-2 h-2 rounded-full ml-1" style={{ backgroundColor: color }} />}
    </div>
  );
}
