import React from 'react';
import { getPriorityColor } from '../../lib/helpers';
import { cn } from '../../lib/helpers';

interface PriorityIndicatorProps {
  priority: 'low' | 'medium' | 'high' | string;
  showLabel?: boolean;
}

export function PriorityIndicator({ priority, showLabel = true }: PriorityIndicatorProps) {
  const colorClass = getPriorityColor(priority);
  
  return (
    <div className="flex items-center gap-1.5" title={`${priority} priority`}>
      <span className={cn("h-2.5 w-2.5 rounded-full border border-current", colorClass)} />
      {showLabel && <span className="text-xs text-text-secondary capitalize">{priority}</span>}
    </div>
  );
}
