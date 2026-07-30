import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Button } from '@/components/ui';
import { useQuery } from '@tanstack/react-query';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, addMonths, subMonths, isSameDay, getDay, parseISO } from 'date-fns';
import api from '../../lib/api';
import StudySessionModal from './StudySessionModal';

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);

  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  
  // Calculate padding days to start on the correct day of the week
  const startDay = getDay(monthStart);
  const prefixDays = Array.from({ length: startDay }, () => null);
  
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
  
  const cells = [...prefixDays, ...daysInMonth];
  
  // Pad the end to complete the grid (if it doesn't end on Saturday)
  const remainingCells = (7 - (cells.length % 7)) % 7;
  const suffixDays = Array.from({ length: remainingCells }, () => null);
  const allCells = [...cells, ...suffixDays];

  const { data: sessions = [], isLoading } = useQuery({
    queryKey: ['study-sessions', format(currentDate, 'yyyy-MM')],
    queryFn: async () => {
      const res = await api.get('/study-sessions');
      // For a real production app, we should pass startDate and endDate as query params.
      return res.data;
    }
  });

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="h-full space-y-6 p-6 flex flex-col">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-3xl font-bold tracking-tight">{format(currentDate, 'MMMM yyyy')}</h1>
          <div className="flex gap-1">
            <Button variant="outline" size="sm" className="h-8 w-8 p-0" onClick={() => setCurrentDate(subMonths(currentDate, 1))}><ChevronLeft className="h-4 w-4" /></Button>
            <Button variant="outline" size="sm" className="h-8 w-8 p-0" onClick={() => setCurrentDate(addMonths(currentDate, 1))}><ChevronRight className="h-4 w-4" /></Button>
          </div>
        </div>
        <Button onClick={() => { setSelectedDate(new Date()); setIsModalOpen(true); }}><Plus className="mr-2 h-4 w-4" /> Add Session</Button>
      </div>

      <div className="flex-1 rounded-xl border bg-card overflow-hidden flex flex-col">
        <div className="grid grid-cols-7 border-b bg-muted/50">
          {days.map(d => (
            <div key={d} className="p-3 text-center text-sm font-semibold text-muted-foreground">{d}</div>
          ))}
        </div>
        
        <div className="grid flex-1 grid-cols-7 auto-rows-[minmax(100px,1fr)]">
          {allCells.map((day, i) => {
            const daySessions = day ? sessions.filter((s: any) => isSameDay(parseISO(s.date), day)) : [];
            const isToday = day && isSameDay(day, new Date());
            
            return (
              <div 
                key={i} 
                className={`border-r border-b p-2 transition-colors ${day ? 'hover:bg-accent/50 cursor-pointer' : ''} ${isToday ? 'bg-primary/5 ring-1 ring-inset ring-primary' : ''}`}
                onClick={() => {
                  if (day) {
                    setSelectedDate(day);
                    setIsModalOpen(true);
                  }
                }}
              >
                {day && (
                  <div className="flex h-full flex-col">
                    <span className={`text-sm font-medium ${isToday ? 'text-primary' : ''}`}>{format(day, 'd')}</span>
                    <div className="mt-1 flex-1 space-y-1 overflow-y-auto">
                      {daySessions.map((session: any) => (
                        <div key={session._id} className="rounded bg-primary/20 px-1 py-0.5 text-[10px] text-primary truncate" title={session.type}>
                          {session.type} ({session.durationMinutes}m)
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
      
      <StudySessionModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        defaultDate={selectedDate}
      />
    </motion.div>
  );
}