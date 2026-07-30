import React from 'react';
import { Card } from '@/components/ui';
import { cn } from '../../lib/helpers';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  iconBgClass?: string;
  iconColorClass?: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  className?: string;
}

export function StatsCard({ 
  title, 
  value, 
  icon, 
  iconBgClass = 'bg-primary-500/10',
  iconColorClass = 'text-primary-500',
  trend,
  className 
}: StatsCardProps) {
  return (
    <Card className={cn('p-5 flex items-center gap-4', className)}>
      <div className={cn('p-3 rounded-xl shrink-0', iconBgClass, iconColorClass)}>
        {icon}
      </div>
      <div className="flex-1">
        <p className="text-sm font-medium text-text-secondary mb-1">{title}</p>
        <div className="flex items-end justify-between">
          <p className="text-2xl font-bold text-text-primary leading-none">{value}</p>
          {trend && (
            <div className={cn(
              "text-xs font-semibold px-2 py-0.5 rounded-full flex items-center gap-1",
              trend.isPositive ? "text-accent-500 bg-accent-500/10" : "text-danger-500 bg-danger-500/10"
            )}>
              {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
