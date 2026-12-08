import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { format, getDaysInMonth, isSameDay, parseISO } from 'date-fns';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '@/lib/api';

interface StudySession {
  _id: string;
  date?: string;
  createdAt?: string;
  durationMinutes?: number;
}

export function StudyConsistencySection() {
  const now = useMemo(() => new Date(), []);
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth());
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());

  const { data: studySessions = [] } = useQuery<StudySession[]>({
    queryKey: ['study-sessions', 'all'],
    queryFn: async () => {
      const res: any = await api.get('/study-sessions');
      return Array.isArray(res?.data) ? res.data : [];
    },
  });

  const calendarStats = useMemo(() => {
    const daysInMonth = getDaysInMonth(new Date(selectedYear, selectedMonth));
    const firstDayWeekday = new Date(selectedYear, selectedMonth, 1).getDay();
    const isCurrentMonth =
      selectedYear === now.getFullYear() && selectedMonth === now.getMonth();
    const elapsedDays = isCurrentMonth ? now.getDate() : daysInMonth;

    const minutesByDay = new Map<number, number>();
    let monthTotalMinutes = 0;

    studySessions.forEach((s) => {
      const rawDate = s.date || s.createdAt;
      if (!rawDate) return;
      try {
        const d = parseISO(rawDate);
        if (d.getFullYear() === selectedYear && d.getMonth() === selectedMonth) {
          const day = d.getDate();
          const mins = s.durationMinutes || 0;
          minutesByDay.set(day, (minutesByDay.get(day) || 0) + mins);
          monthTotalMinutes += mins;
        }
      } catch {
        // Ignore malformed dates
      }
    });

    const activeDaysCount = minutesByDay.size;
    const consistency =
      elapsedDays > 0 ? Math.min(100, Math.round((activeDaysCount / elapsedDays) * 100)) : 0;
    const dailyAvgMinutes = elapsedDays > 0 ? Math.round(monthTotalMinutes / elapsedDays) : 0;
    const hoursThisMonth = (monthTotalMinutes / 60).toFixed(1);

    return {
      daysInMonth,
      firstDayWeekday,
      minutesByDay,
      activeDaysCount,
      consistency,
      dailyAvgMinutes,
      hoursThisMonth,
    };
  }, [now, selectedMonth, selectedYear, studySessions]);

  const handlePrevMonth = () => {
    if (selectedMonth === 0) {
      setSelectedMonth(11);
      setSelectedYear((y) => y - 1);
    } else {
      setSelectedMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    const isAtCurrent =
      selectedYear === now.getFullYear() && selectedMonth === now.getMonth();
    if (isAtCurrent) return;
    if (selectedMonth === 11) {
      setSelectedMonth(0);
      setSelectedYear((y) => y + 1);
    } else {
      setSelectedMonth((m) => m + 1);
    }
  };

  const isViewingCurrentMonth =
    selectedYear === now.getFullYear() && selectedMonth === now.getMonth();

  return (
    <section
      aria-labelledby="study-consistency-heading"
      className="rounded-xl border border-border bg-card p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted text-foreground">
            <Calendar className="h-4 w-4" />
          </div>
          <div>
            <h2
              id="study-consistency-heading"
              className="text-sm font-semibold tracking-tight text-foreground"
            >
              Study Consistency &amp; Statistics
            </h2>
            <p className="text-xs text-muted-foreground">
              {format(new Date(selectedYear, selectedMonth), 'MMMM yyyy')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label="Previous month"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="min-w-[110px] text-center text-xs font-medium text-foreground">
            {format(new Date(selectedYear, selectedMonth), 'MMM yyyy')}
          </span>
          <button
            type="button"
            onClick={handleNextMonth}
            disabled={isViewingCurrentMonth}
            aria-label="Next month"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-8">
          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-medium text-muted-foreground">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <div key={day} className="py-1">
                {day}
              </div>
            ))}
          </div>
          <div className="mt-1 grid grid-cols-7 gap-1.5">
            {Array.from({ length: calendarStats.firstDayWeekday }).map((_, idx) => (
              <div key={`empty-${idx}`} className="h-9 rounded-md" />
            ))}
            {Array.from({ length: calendarStats.daysInMonth }).map((_, idx) => {
              const dayNumber = idx + 1;
              const cellDate = new Date(selectedYear, selectedMonth, dayNumber);
              const isToday = isSameDay(cellDate, now);
              const mins = calendarStats.minutesByDay.get(dayNumber) || 0;

              let cellStyle = 'bg-muted/40 text-muted-foreground border-transparent';
              if (mins > 0 && mins < 30) {
                cellStyle = 'bg-primary/20 text-foreground border-primary/20';
              } else if (mins >= 30 && mins < 90) {
                cellStyle = 'bg-primary/45 text-foreground border-primary/30';
              } else if (mins >= 90) {
                cellStyle = 'bg-primary text-primary-foreground border-primary';
              }

              return (
                <div
                  key={dayNumber}
                  title={
                    mins > 0
                      ? `${format(cellDate, 'MMM d')}: ${mins} min studied`
                      : `${format(cellDate, 'MMM d')}: No study logged`
                  }
                  className={`flex h-9 items-center justify-center rounded-md border text-xs tabular-nums transition-colors ${cellStyle} ${
                    isToday
                      ? 'ring-1 ring-primary ring-offset-1 ring-offset-background font-semibold'
                      : ''
                  }`}
                >
                  {dayNumber}
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 lg:col-span-4 lg:grid-cols-1">
          <div className="rounded-lg border border-border/70 bg-background/60 p-3.5">
            <p className="text-xs text-muted-foreground">Consistency</p>
            <p className="mt-1 text-xl font-semibold tabular-nums text-foreground">
              {calendarStats.consistency}%
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              {calendarStats.activeDaysCount} active{' '}
              {calendarStats.activeDaysCount === 1 ? 'day' : 'days'}
            </p>
          </div>

          <div className="rounded-lg border border-border/70 bg-background/60 p-3.5">
            <p className="text-xs text-muted-foreground">Daily Average</p>
            <p className="mt-1 text-xl font-semibold tabular-nums text-foreground">
              {calendarStats.dailyAvgMinutes}m
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">per day this month</p>
          </div>

          <div className="rounded-lg border border-border/70 bg-background/60 p-3.5">
            <p className="text-xs text-muted-foreground">Monthly Total</p>
            <p className="mt-1 text-xl font-semibold tabular-nums text-foreground">
              {calendarStats.hoursThisMonth}h
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">logged study time</p>
          </div>
        </div>
      </div>
    </section>
  );
}
