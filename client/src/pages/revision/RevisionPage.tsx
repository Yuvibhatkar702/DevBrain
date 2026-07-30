import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, RotateCcw, CalendarClock, Brain, BookOpen } from 'lucide-react';
import { Button, Card, CardContent, Badge } from '@/components/ui';

export default function RevisionPage() {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Spaced Repetition</h1>
          <p className="text-muted-foreground mt-1">Review items to strengthen your memory</p>
        </div>
        <div className="flex gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-primary">12</div>
            <div className="text-xs text-muted-foreground uppercase">Due Today</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-green-500">5</div>
            <div className="text-xs text-muted-foreground uppercase">Completed</div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold flex items-center gap-2 text-red-500"><CalendarClock className="h-5 w-5" /> Overdue (3)</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1,2,3].map(i => (
            <Card key={i} className="border-red-500/50 bg-red-500/5">
              <CardContent className="p-4 space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2 text-red-500">
                    <Brain className="h-4 w-4" />
                    <span className="text-xs font-semibold uppercase">Interview Q</span>
                  </div>
                  <Badge variant="outline" className="text-red-500 border-red-500/50">Lvl 2</Badge>
                </div>
                <h3 className="font-semibold line-clamp-2">Explain Event Delegation in JavaScript</h3>
                <div className="flex gap-2 pt-2">
                  <Button size="sm" variant="outline" className="w-full text-xs hover:bg-red-500 hover:text-white"><RotateCcw className="mr-2 h-3 w-3" /> Need Review</Button>
                  <Button size="sm" className="w-full text-xs bg-red-500 hover:bg-red-600"><CheckCircle2 className="mr-2 h-3 w-3" /> Got it</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold flex items-center gap-2 text-amber-500"><CalendarClock className="h-5 w-5" /> Due Today (9)</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1,2].map(i => (
            <Card key={i} className="border-amber-500/50 bg-amber-500/5">
              <CardContent className="p-4 space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2 text-amber-500">
                    <BookOpen className="h-4 w-4" />
                    <span className="text-xs font-semibold uppercase">Note</span>
                  </div>
                  <Badge variant="outline" className="text-amber-500 border-amber-500/50">Lvl 4</Badge>
                </div>
                <h3 className="font-semibold line-clamp-2">React Context API Best Practices</h3>
                <div className="flex gap-2 pt-2">
                  <Button size="sm" variant="outline" className="w-full text-xs hover:bg-amber-500 hover:text-white"><RotateCcw className="mr-2 h-3 w-3" /> Need Review</Button>
                  <Button size="sm" className="w-full text-xs bg-amber-500 hover:bg-amber-600 text-white"><CheckCircle2 className="mr-2 h-3 w-3" /> Got it</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </motion.div>
  );
}