import React from 'react';
import { getStatusColor } from '../../lib/helpers';

interface StatusBadgeProps {
  status: 'not_started' | 'in_progress' | 'completed' | 'on_hold' | string;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const colorClass = getStatusColor(status);
  const label = status.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${colorClass}`}>
      {label}
    </span>
  );
}
