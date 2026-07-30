import React from 'react';
import { Badge } from '@/components/ui';
import { getDifficultyColor } from '../../lib/helpers';

interface DifficultyBadgeProps {
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert' | string;
}

export function DifficultyBadge({ difficulty }: DifficultyBadgeProps) {
  const colorClass = getDifficultyColor(difficulty);
  
  return (
    <span className={`inline-flex items-center rounded-full border border-current px-2.5 py-0.5 text-xs font-semibold ${colorClass}`}>
      {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
    </span>
  );
}
