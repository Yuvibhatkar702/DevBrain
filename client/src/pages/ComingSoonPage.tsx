import React from 'react';
import { Construction } from 'lucide-react';

export default function ComingSoonPage() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center h-full min-h-[80vh] p-8 text-center" style={{ background: 'var(--background)' }}>
      <div className="h-20 w-20 rounded-3xl flex items-center justify-center mb-6 animate-pulse" style={{ background: 'rgba(59,130,246,0.1)' }}>
        <Construction className="h-10 w-10" style={{ color: '#3b82f6' }} />
      </div>
      
      <h1 className="text-3xl font-bold mb-3" style={{ color: 'var(--foreground)', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
        Coming Soon
      </h1>
      
      <p className="max-w-md text-[15px] leading-relaxed" style={{ color: 'var(--muted-foreground)' }}>
        We are working hard to bring you this feature. Stay tuned for updates! It will be available in a future release.
      </p>
    </div>
  );
}
