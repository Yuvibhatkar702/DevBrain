import BillingPanel from './BillingPanel';
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Moon, Sun, Download, Trash2, KeyRound } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Button, Card, CardContent, Input } from '@/components/ui';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { useDialog } from '@/contexts/DialogContext';
import api from '@/lib/api';

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { user, setUser, logout } = useAuth();
  const { showConfirm } = useDialog();
  const [notifications, setNotifications] = useState<boolean>(user?.settings?.notifications ?? true);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isExporting, setIsExporting] = useState(false);

  const toggleNotificationsMutation = useMutation({
    mutationFn: async (nextVal: boolean) => {
      const res: any = await api.patch('/auth/profile', {
        settings: { ...(user?.settings || {}), theme, notifications: nextVal },
      });
      return res.data;
    },
    onSuccess: (updated) => {
      setUser?.(updated);
      toast.success('Preference saved');
    },
    onError: (err: any) => toast.error(err.message || 'Failed to update preference'),
  });

  const passwordMutation = useMutation({
    mutationFn: async () => api.patch('/auth/password', { currentPassword, newPassword }),
    onSuccess: () => {
      toast.success('Password updated!');
      setCurrentPassword('');
      setNewPassword('');
    },
    onError: (err: any) => toast.error(err.message || 'Failed to change password'),
  });

  const deleteMutation = useMutation({
    mutationFn: async () => api.delete('/auth/account'),
    onSuccess: async () => {
      toast.success('Account deleted');
      await logout();
    },
    onError: (err: any) => toast.error(err.message || 'Failed to delete account'),
  });

  const handleExport = async () => {
    try {
      setIsExporting(true);
      const res: any = await api.get('/auth/export');
      const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `yuvistack-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Backup downloaded!');
    } catch (err: any) {
      toast.error(err.message || 'Failed to export data');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="desk-page max-w-4xl mx-auto space-y-8 p-6">
      <h1 className="text-3xl font-bold tracking-tight font-serif">Settings</h1>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Appearance</h2>
        <Card>
          <CardContent className="p-6">
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-colors ${theme === 'light' ? 'border-foreground bg-background' : 'border-transparent bg-muted/50 text-muted-foreground hover:bg-muted'}`}
              >
                <Sun className="h-7 w-7 mb-2" />
                <span className="font-medium text-sm">Light</span>
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-colors ${theme === 'dark' ? 'border-foreground bg-background' : 'border-transparent bg-muted/50 text-muted-foreground hover:bg-muted'}`}
              >
                <Moon className="h-7 w-7 mb-2" />
                <span className="font-medium text-sm">Dark</span>
              </button>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Preferences</h2>
        <Card>
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <h3 className="font-medium">Study & Revision Reminders</h3>
              <p className="text-sm text-muted-foreground">Receive reminders for due topics and daily goals</p>
            </div>
            <button
              type="button"
              onClick={() => {
                const next = !notifications;
                setNotifications(next);
                toggleNotificationsMutation.mutate(next);
              }}
              className={`w-12 h-6 rounded-full relative transition-colors ${notifications ? 'bg-foreground' : 'bg-muted'}`}
            >
              <div className={`w-4 h-4 bg-background rounded-full absolute top-1 transition-all ${notifications ? 'right-1' : 'left-1'}`} />
            </button>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Security</h2>
        <Card>
          <CardContent className="p-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                passwordMutation.mutate();
              }}
              className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end"
            >
              <Input
                label="Current Password"
                type="password"
                value={currentPassword}
                onChange={e => setCurrentPassword(e.target.value)}
                required
              />
              <Input
                label="New Password"
                type="password"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                minLength={6}
                required
              />
              <Button type="submit" isLoading={passwordMutation.isPending}>
                <KeyRound className="mr-2 h-4 w-4" /> Update Password
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Data Management</h2>
        <Card>
          <CardContent className="p-6 flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
            <div>
              <h3 className="font-medium">Export Knowledge Base</h3>
              <p className="text-sm text-muted-foreground">Download all your subjects, notes, DSA problems, and bookmarks as JSON</p>
            </div>
            <Button variant="outline" onClick={handleExport} isLoading={isExporting}>
              <Download className="mr-2 h-4 w-4" /> Export JSON
            </Button>
          </CardContent>
        </Card>
      </div>

      <BillingPanel />
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-red-500">Danger Zone</h2>
        <Card className="border-red-500/50 bg-red-500/5">
          <CardContent className="p-6 flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
            <div>
              <h3 className="font-medium text-red-500">Delete Account</h3>
              <p className="text-sm text-red-500/80">Permanently remove your account and all learning data</p>
            </div>
            <Button
              variant="danger"
              isLoading={deleteMutation.isPending}
              onClick={async () => {
                const confirmed = await showConfirm({
                  title: 'Delete Account',
                  message: 'Are you sure you want to permanently delete your account and all data? This cannot be undone.',
                  confirmText: 'Delete Account',
                  variant: 'danger',
                });
                if (confirmed) {
                  deleteMutation.mutate();
                }
              }}
            >
              <Trash2 className="mr-2 h-4 w-4" /> Delete Account
            </Button>
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}
