import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Bookmark, Code2, Layers } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { useTheme } from '../../contexts/ThemeContext';

export default function AuthLayout({ children, title, subtitle }: { children: ReactNode; title: string; subtitle: string }) {
  const { theme } = useTheme();
  return (
    <main className="account-desk">
      <header><Link to="/" aria-label="YuviStack home"><BrandLogo showTagline={false} darkBg={theme === 'dark'} /></Link></header>
      <div className="account-spread">
        <aside className="account-cover" aria-label="Example study notebook">
          <div className="cover-binding" aria-hidden="true" />
          <div className="cover-title"><BookOpen size={32} /><p>Study notebook</p><h2>Field<br /><em>notes.</em></h2></div>
          <div className="cover-index"><span><Layers /> Roadmaps</span><span><Code2 /> Practice</span><span><Bookmark /> Revision</span></div>
        </aside>
        <section className="account-form"><h1>{title}</h1><p className="account-subtitle">{subtitle}</p>{children}</section>
      </div>
    </main>
  );
}
