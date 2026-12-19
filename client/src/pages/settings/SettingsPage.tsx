import BillingPanel from './BillingPanel';
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Moon, Sun, Download, Trash2, KeyRound, Bell, Palette, Shield, Database, AlertTriangle } from 'lucide-react';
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
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="desk-page max-w-5xl mx-auto space-y-6 p-6 pb-16"
    >
      <div className="border-b border-border/70 pb-4">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight font-serif">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your subscription, appearance, security, and workspace data.
        </p>
      </div>

      {/* Subscription & Billing */}
      <BillingPanel />

      {/* Appearance & Reminders */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card className="rounded-2xl border-border/80 shadow-2xs">
          <CardContent className="p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Palette className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-semibold">Appearance</h2>
                <p className="text-xs text-muted-foreground">Choose your workspace theme</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all cursor-pointer ${
                  theme === 'light'
                    ? 'border-primary bg-primary/5 text-primary'
                    : 'border-border/60 bg-muted/30 text-muted-foreground hover:bg-muted/60'
                }`}
              >
                <Sun className="h-5 w-5 mb-1.5" />
                <span className="font-medium text-xs">Light</span>
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all cursor-pointer ${
                  theme === 'dark'
                    ? 'border-primary bg-primary/5 text-primary'
                    : 'border-border/60 bg-muted/30 text-muted-foreground hover:bg-muted/60'
                }`}
              >
                <Moon className="h-5 w-5 mb-1.5" />
                <span className="font-medium text-xs">Dark</span>
              </button>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/80 shadow-2xs">
          <CardContent className="p-6 flex flex-col justify-between h-full gap-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Bell className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-semibold">Preferences</h2>
                <p className="text-xs text-muted-foreground">Control study notifications</p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 rounded-xl border border-border/70 bg-muted/20 p-4">
              <div>
                <h3 className="text-sm font-medium">Study &amp; Revision Reminders</h3>
                <p className="text-xs text-muted-foreground">
                  Receive reminders for due topics and daily goals
                </p>
              </div>
              <button
                type="button"
                aria-label="Toggle study and revision reminders"
                aria-pressed={notifications}
                onClick={() => {
                  const next = !notifications;
                  setNotifications(next);
                  toggleNotificationsMutation.mutate(next);
                }}
                className={`w-11 h-6 rounded-full relative shrink-0 transition-colors cursor-pointer ${
                  notifications ? 'bg-primary' : 'bg-muted-foreground/30'
                }`}
              >
                <span
                  className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all shadow-2xs ${
                    notifications ? 'right-1' : 'left-1'
                  }`}
                />
              </button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Security */}
      <Card className="rounded-2xl border-border/80 shadow-2xs">
        <CardContent className="p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Shield className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-semibold">Security</h2>
              <p className="text-xs text-muted-foreground">Update your account password (minimum 6 characters)</p>
            </div>
          </div>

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
              placeholder="••••••••"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
            <Input
              label="New Password"
              type="password"
              placeholder="••••••••"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              minLength={6}
              required
            />
            <Button type="submit" isLoading={passwordMutation.isPending}>
              <KeyRound className="mr-2 h-4 w-4" /> Update Password
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Data Management & Danger Zone */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card className="rounded-2xl border-border/80 shadow-2xs">
          <CardContent className="p-6 flex flex-col justify-between h-full gap-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Database className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-semibold">Export Knowledge Base</h2>
                <p className="text-xs text-muted-foreground">
                  Download subjects, notes, DSA problems &amp; bookmarks as JSON
                </p>
              </div>
            </div>
            <div>
              <Button variant="outline" onClick={handleExport} isLoading={isExporting}>
                <Download className="mr-2 h-4 w-4" /> Export JSON
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-destructive/30 bg-destructive/5 shadow-2xs">
          <CardContent className="p-6 flex flex-col justify-between h-full gap-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-destructive/15 text-destructive">
                <AlertTriangle className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-destructive">Delete Account</h2>
                <p className="text-xs text-muted-foreground">
                  Permanently remove your account and all learning data
                </p>
              </div>
            </div>
            <div>
              <Button
                variant="danger"
                isLoading={deleteMutation.isPending}
                onClick={async () => {
                  const confirmed = await showConfirm({
                    title: 'Delete Account',
                    message:
                      'Are you sure you want to permanently delete your account and all data? This cannot be undone.',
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
            </div>
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}
