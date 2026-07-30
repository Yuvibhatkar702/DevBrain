import React from 'react';
import { cn } from '../../lib/helpers';

interface ProgressBarProps {
  progress: number;
  label?: string;
  showPercentage?: boolean;
  className?: string;
  colorClass?: string;
}

export function ProgressBar({ 
  progress, 
  label, 
  showPercentage = true, 
  className,
  colorClass = 'bg-primary-500'
}: ProgressBarProps) {
  const safeProgress = Math.min(Math.max(progress, 0), 100);
  
  return (
    <div className={cn('w-full', className)}>
      {(label || showPercentage) && (
        <div className="flex justify-between items-center mb-1.5 text-sm">
          {label && <span className="font-medium text-text-secondary">{label}</span>}
          {showPercentage && <span className="font-bold text-text-primary">{safeProgress}%</span>}
        </div>
      )}
      <div className="w-full bg-surface-800 rounded-full h-2 overflow-hidden">
        <div 
          className={cn('h-full rounded-full transition-all duration-500 ease-out', colorClass)}
          style={{ width: `${safeProgress}%` }}
        />
      </div>
    </div>
  );
}
