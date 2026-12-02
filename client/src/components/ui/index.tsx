import React from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

export const Button = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
    size?: 'sm' | 'md' | 'lg';
    isLoading?: boolean;
  }
>(({ className = '', variant = 'primary', size = 'md', isLoading, children, ...props }, ref) => {
  const baseStyles =
    'inline-flex items-center justify-center rounded-xl font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-background text-sm cursor-pointer';
  const variants = {
    primary:
      'bg-primary text-primary-foreground shadow-sm hover:bg-primary/90',
    secondary: 'bg-muted text-foreground hover:bg-muted/80',
    outline: 'border-2 border-border text-foreground hover:bg-muted/60 bg-transparent',
    ghost: 'hover:bg-muted text-muted-foreground hover:text-foreground',
    danger: 'bg-red-500 text-white hover:bg-red-600 shadow-sm',
  };
  const sizes = {
    sm: 'h-9 px-4 text-xs',
    md: 'h-10 py-2 px-5',
    lg: 'h-12 px-7 text-base',
  };
  return (
    <button
      ref={ref}
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
});
Button.displayName = 'Button';

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement> & { label?: string; error?: string }>(
  ({ className = '', label, error, ...props }, ref) => (
    <div className="w-full">
      {label && <label className="block text-xs font-semibold text-foreground mb-1.5">{label}</label>}
      <input
        ref={ref}
        className={`flex h-10 w-full rounded-xl border ${error ? 'border-red-500' : 'border-border'} bg-card px-3.5 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  )
);
Input.displayName = 'Input';

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; error?: string }>(
  ({ className = '', label, error, ...props }, ref) => (
    <div className="w-full">
      {label && <label className="block text-xs font-semibold text-foreground mb-1.5">{label}</label>}
      <textarea
        ref={ref}
        className={`flex min-h-[80px] w-full rounded-xl border ${error ? 'border-red-500' : 'border-border'} bg-card px-3.5 py-2.5 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  )
);
Textarea.displayName = 'Textarea';

export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string; error?: string; options?: {label: string, value: string}[] }>(
  ({ className = '', label, error, options, ...props }, ref) => (
    <div className="w-full">
      {label && <label className="block text-xs font-semibold text-foreground mb-1.5">{label}</label>}
      <select
        ref={ref}
        className={`flex h-10 w-full rounded-xl border ${error ? 'border-red-500' : 'border-border'} bg-card px-3.5 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
        {...props}
      >
        {options?.map(opt => <option key={opt.value} value={opt.value} className="bg-card">{opt.label}</option>)}
        {props.children}
      </select>
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  )
);
Select.displayName = 'Select';

export const Card = ({ className = '', children, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={`workspace-card rounded-2xl border border-border bg-card text-card-foreground shadow-sm ${className}`} {...props}>{children}</div>
);

export const CardHeader = ({ className = '', children, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={`flex flex-col space-y-1.5 p-6 ${className}`} {...props}>{children}</div>
);

export const CardTitle = ({ className = '', children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
  <h3 className={`text-lg font-bold leading-none tracking-tight ${className}`} {...props}>{children}</h3>
);

export const CardContent = ({ className = '', children, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={`p-6 pt-0 ${className}`} {...props}>{children}</div>
);

export const Badge = ({ className = '', variant = 'default', children, ...props }: React.HTMLAttributes<HTMLDivElement> & { variant?: 'default' | 'secondary' | 'outline' | 'destructive' | 'success' | 'warning' }) => {
  const variants = {
    default: 'border-transparent bg-primary text-primary-foreground',
    secondary: 'border-transparent bg-muted text-foreground',
    destructive: 'border-transparent bg-red-500 text-white',
    outline: 'border-border text-foreground bg-transparent',
    success: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
    warning: 'border-[#ffd7a8] bg-[#fff7ed] text-[#f05100] dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
  };
  return (
    <div className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${variants[variant]} ${className}`} {...props}>
      {children}
    </div>
  );
};

export const Modal = ({ isOpen, onClose, title, children }: { isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }) => {
  if (!isOpen) return null;
  const modal = (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm">
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} role="dialog" aria-modal="true" aria-label={title} className="w-full max-h-[90dvh] overflow-y-auto max-w-lg rounded-2xl border border-border bg-card p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">{title}</h2>
          <button aria-label="Close dialog" onClick={onClose} className="rounded-full p-1.5 hover:bg-muted text-muted-foreground">✕</button>
        </div>
        {children}
      </motion.div>
    </div>
  );
  return typeof document !== 'undefined' ? createPortal(modal, document.body) : modal;
};
