import React from 'react';
import { motion } from 'framer-motion';
import { Moon, Sun, Monitor, Download, Upload, Trash2, Bell } from 'lucide-react';
import { Button, Card, CardContent, Input } from '@/components/ui';

export default function SettingsPage() {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto space-y-8 p-6">
      <h1 className="text-3xl font-bold tracking-tight">Settings</h1>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Appearance</h2>
        <Card>
          <CardContent className="p-6">
            <div className="grid grid-cols-3 gap-4">
              <button className="flex flex-col items-center justify-center p-4 rounded-xl border-2 border-primary bg-background">
                <Moon className="h-8 w-8 mb-2" />
                <span className="font-medium">Dark</span>
              </button>
              <button className="flex flex-col items-center justify-center p-4 rounded-xl border-2 border-transparent bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
                <Sun className="h-8 w-8 mb-2" />
                <span className="font-medium">Light</span>
              </button>
              <button className="flex flex-col items-center justify-center p-4 rounded-xl border-2 border-transparent bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
                <Monitor className="h-8 w-8 mb-2" />
                <span className="font-medium">System</span>
              </button>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Notifications</h2>
        <Card>
          <CardContent className="p-0 divide-y">
            {[
              { title: 'Revision Reminders', desc: 'Get reminded about items due for review' },
              { title: 'Interview Practice', desc: 'Daily interview question prompts' },
              { title: 'Daily Goal', desc: 'Reminder to hit your daily study goal' }
            ].map(n => (
              <div key={n.title} className="p-6 flex items-center justify-between">
                <div>
                  <h3 className="font-medium">{n.title}</h3>
                  <p className="text-sm text-muted-foreground">{n.desc}</p>
                </div>
                <div className="w-12 h-6 bg-primary rounded-full relative cursor-pointer">
                  <div className="w-4 h-4 bg-white rounded-full absolute right-1 top-1" />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Data Management</h2>
        <Card>
          <CardContent className="p-6 space-y-6">
            <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
              <div>
                <h3 className="font-medium">Export Data</h3>
                <p className="text-sm text-muted-foreground">Download your entire knowledge base</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline"><Download className="mr-2 h-4 w-4" /> JSON</Button>
                <Button variant="outline"><Download className="mr-2 h-4 w-4" /> CSV</Button>
              </div>
            </div>
            <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center pt-6 border-t">
              <div>
                <h3 className="font-medium">Import Data</h3>
                <p className="text-sm text-muted-foreground">Restore from a previous backup</p>
              </div>
              <Button variant="outline"><Upload className="mr-2 h-4 w-4" /> Choose File</Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-red-500">Danger Zone</h2>
        <Card className="border-red-500/50 bg-red-500/5">
          <CardContent className="p-6 flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
            <div>
              <h3 className="font-medium text-red-500">Delete Account</h3>
              <p className="text-sm text-red-500/80">Permanently remove your account and all data</p>
            </div>
            <Button variant="danger"><Trash2 className="mr-2 h-4 w-4" /> Delete Account</Button>
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}