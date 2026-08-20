import React from 'react';

export default function AuthLayout({
  children,
  title,
  subtitle
}: {
  children: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="min-h-screen w-full flex bg-[var(--background)]">
      {/* ===== LEFT HERO PANEL ===== */}
      <div className="hidden md:flex md:w-[60%] flex-col justify-between p-12 xl:p-24 border-r border-[var(--border)]">
        {/* Logo area */}
        <div>
          <span className="text-sm font-semibold uppercase tracking-widest text-[var(--foreground)]">
            YuviStack
          </span>
        </div>
        
        {/* Main content */}
        <div className="max-w-2xl">
          <h1
            className="text-6xl xl:text-[5.5rem] mb-8 text-[var(--foreground)] tracking-tight"
            style={{ fontFamily: "'Playfair Display', serif", fontWeight: 400, lineHeight: 1.05 }}
          >
            The art of <br/>continuous <br/>learning.
          </h1>
          <p className="text-[10px] text-[var(--muted-foreground)] uppercase tracking-[0.2em] font-semibold">
            Structured knowledge &bull; Integrated environments &bull; Deep mastery
          </p>
        </div>

        {/* Footer */}
        <div className="text-[10px] text-[var(--muted-foreground)] uppercase tracking-[0.2em] font-semibold">
          © {new Date().getFullYear()} YuviStack. Edition 1.0
        </div>
      </div>

      {/* ===== RIGHT FORM PANEL ===== */}
      <div className="flex-1 flex flex-col justify-center p-8 sm:p-16 relative">
        <div className="w-full max-w-sm mx-auto">
          {/* Mobile Logo */}
          <div className="md:hidden mb-16 border-b border-[var(--border)] pb-6">
            <span className="text-sm font-semibold uppercase tracking-widest text-[var(--foreground)]">
              YuviStack
            </span>
          </div>

          <div className="mb-12">
            <h2
              className="text-4xl mb-4 text-[var(--foreground)]"
              style={{ fontFamily: "'Playfair Display', serif", fontWeight: 400 }}
            >
              {title}
            </h2>
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--muted-foreground)]">
              {subtitle}
            </p>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}
