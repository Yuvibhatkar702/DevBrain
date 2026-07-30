import React from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Button } from '@/components/ui';

export default function CalendarPage() {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  
  // Generating a simple 35-cell grid for mockup
  const cells = Array.from({ length: 35 }, (_, i) => {
    const day = i - 2; // Offset for starting day
    return day > 0 && day <= 31 ? day : null;
  });

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="h-full space-y-6 p-6 flex flex-col">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-3xl font-bold tracking-tight">August 2024</h1>
          <div className="flex gap-1">
            <Button variant="outline" size="sm" className="h-8 w-8 p-0"><ChevronLeft className="h-4 w-4" /></Button>
            <Button variant="outline" size="sm" className="h-8 w-8 p-0"><ChevronRight className="h-4 w-4" /></Button>
          </div>
        </div>
        <Button><Plus className="mr-2 h-4 w-4" /> Add Session</Button>
      </div>

      <div className="flex-1 rounded-xl border bg-card overflow-hidden flex flex-col">
        <div className="grid grid-cols-7 border-b bg-muted/50">
          {days.map(d => (
            <div key={d} className="p-3 text-center text-sm font-semibold text-muted-foreground">{d}</div>
          ))}
        </div>
        
        <div className="grid flex-1 grid-cols-7 grid-rows-5">
          {cells.map((day, i) => (
            <div key={i} className={`border-r border-b p-2 transition-colors hover:bg-accent/50 ${day === 15 ? 'bg-primary/5 ring-1 ring-inset ring-primary' : ''}`}>
              {day && (
                <div className="flex h-full flex-col">
                  <span className={`text-sm font-medium ${day === 15 ? 'text-primary' : ''}`}>{day}</span>
                  {day % 5 === 0 && (
                    <div className="mt-1 space-y-1">
                      <div className="h-1.5 w-full rounded-full bg-blue-500" />
                      <div className="h-1.5 w-3/4 rounded-full bg-green-500" />
                    </div>
                  )}
                  {day === 15 && (
                    <div className="mt-1 space-y-1">
                      <div className="rounded bg-primary/20 px-1 py-0.5 text-[10px] text-primary truncate">DSA Practice</div>
                      <div className="rounded bg-purple-500/20 px-1 py-0.5 text-[10px] text-purple-500 truncate">System Design Mock</div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}