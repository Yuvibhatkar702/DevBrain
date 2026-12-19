import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Code2, FileText, Layers, Mic2, RotateCcw } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { BrandLogo } from '@/components/BrandLogo';
import './study-studio.css';

const views = ['Roadmap', 'Notes', 'Recall'] as const;
const tools = [
  { icon: Layers, name: 'Learning roadmaps', text: 'Break any syllabus into subjects, chapters, and topics you can revisit.' },
  { icon: FileText, name: 'Smart notes', text: 'Turn lecture PDFs into notes and flashcards you can revisit before an exam.' },
  { icon: Code2, name: 'Coding practice', text: 'Write and run programs in the code lab, then keep track of practice problems.' },
  { icon: Mic2, name: 'AI study tutor', text: 'Ask DEVI to explain a concept, quiz you, or plan a study session in your language.' },
];

export default function LandingPage() {
  const [view, setView] = useState<typeof views[number]>('Roadmap');
  const [done, setDone] = useState([true, false, false]);
  const [revealed, setRevealed] = useState(false);
  const count = done.filter(Boolean).length;
  return (
    <div className="studio">
      <SEO title="Your study workspace" description="Study with roadmaps, smart notes, coding practice and mock interviews in one student workspace." />
      <header className="studio-nav">
        <Link to="/" aria-label="YuviStack home"><BrandLogo showTagline={false} /></Link>
        <nav aria-label="Main navigation"><a href="#features">Study tools</a><a href="#pricing">Pricing</a><Link to="/login">Sign in</Link><Link className="studio-button compact" to="/register">Start 6-day trial</Link></nav>
      </header>
      <main>
        <section className="studio-hero">
          <div className="studio-intro">
            <p className="studio-label"><BookOpen size={17} /> A workspace for every subject</p>
            <h1>Your study desk,<br /><em>all in one place.</em></h1>
            <p className="studio-lead">Organize your syllabus, turn lectures into notes, and test what you remember. Your next study session starts right here.</p>
            <Link className="studio-button" to="/register">Create my workspace</Link>
            <Link to="/try-code" className="ml-4 font-semibold underline underline-offset-4">Try the code lab</Link>
          </div>
          <section className="studio-demo" id="how-it-works" aria-label="Interactive sample notebook">
            <div className="studio-sheet">
              <div className="studio-binding" aria-hidden="true">{Array.from({ length: 7 }, (_, i) => <i key={i} />)}</div>
              <div className="studio-sheet-body">
                <p className="studio-kicker">Sample notebook</p>
                <h2>The water cycle</h2>
                <div className="studio-tabs" role="group" aria-label="Notebook views">{views.map(v => <button key={v} aria-pressed={view === v} onClick={() => setView(v)}>{v}</button>)}</div>
                {view === 'Roadmap' && <div className="studio-lesson"><p className="studio-meta">{count} of 3 topics complete</p>{['Evaporation', 'Condensation', 'Precipitation'].map((topic, i) => <label key={topic}><input type="checkbox" checked={done[i]} onChange={() => setDone(old => old.map((value, j) => j === i ? !value : value))} /><span>{topic}</span></label>)}</div>}
                {view === 'Notes' && <div className="studio-lesson"><h3>Condensation</h3><p>As air cools, water vapour condenses into tiny droplets. Think of the beads on the outside of a cold glass.</p></div>}
                {view === 'Recall' && <div className="studio-lesson"><p className="studio-meta">Practice card</p><h3>How do clouds form?</h3>{revealed && <p>Water vapour condenses onto tiny particles as rising air cools.</p>}<button className="studio-recall" onClick={() => setRevealed(!revealed)}><RotateCcw size={16} />{revealed ? 'Hide answer' : 'Reveal answer'}</button></div>}
              </div>
            </div>
          </section>
        </section>
        <section id="features" className="studio-tools"><h2>Inside your workspace</h2><div>{tools.map(({ icon: Icon, name, text }) => <article key={name}><Icon size={25} /><h3>{name}</h3><p>{text}</p></article>)}</div></section>
        <section id="pricing" className="studio-tools">
          <h2>Simple, student-friendly pricing</h2>
          <div className="max-w-xl mx-auto">
            <article className="text-left space-y-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-primary">6-Day Free Trial Included</p>
              <h3 className="text-2xl font-bold">₹99 <span className="text-sm font-normal opacity-75">/ year</span></h3>
              <p>Start with a full 6-day free trial—no upfront payment required. After your trial, keep everything unlocked for just ₹99/year.</p>
              <div className="pt-2">
                <Link className="studio-button compact" to="/register">Start 6-day free trial</Link>
              </div>
            </article>
          </div>
        </section>
      </main>
      <footer id="about"><BrandLogo size="sm" showTagline={false} /><Link to="/login">Open my workspace</Link></footer>
    </div>
  );
}
