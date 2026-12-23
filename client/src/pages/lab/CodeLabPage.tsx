import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, Square, Save } from 'lucide-react';
import { Button, Card, Select } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';
import { runProgram, type Language } from './runner';
import toast from 'react-hot-toast';

const filenames: Record<Language, string> = { Java: 'Main.java', C: 'main.c', 'C++': 'main.cpp', Python: 'practice.py', JavaScript: 'practice.js' };
const examples = {
  Java: 'public class Main {\n  public static void main(String[] args) {\n    System.out.println("Hello from Java");\n  }\n}',
  C: '#include <stdio.h>\nint main(void) {\n  puts("Hello from C");\n  return 0;\n}',
  'C++': '#include <iostream>\nint main() {\n  std::cout << "Hello from C++" << std::endl;\n}',

  Python: 'scores = [72, 85, 91]\nfor score in scores:\n    print(score, "pass" if score >= 75 else "review")',
  JavaScript: 'const scores = [72, 85, 91];\nfor (const score of scores) {\n  console.log(score, score >= 75 ? "pass" : "review");\n}',
};

export default function CodeLabPage() {
  const { isAuthenticated } = useAuth();
  const [language, setLanguage] = useState<Language>('Python');
  const [drafts, setDrafts] = useState(examples);
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [running, setRunning] = useState(false);
  const [saving, setSaving] = useState(false);
  const controller = useRef<AbortController | null>(null);
  useEffect(() => () => controller.current?.abort(), []);
  async function run() {
    if (controller.current) return;
    const current = new AbortController();
    controller.current = current;
    setRunning(true);
    setOutput('');
    try { setOutput(await runProgram(language, drafts[language], input, current.signal)); }
    catch (error) { setOutput(current.signal.aborted ? 'Execution stopped.' : String(error)); }
    finally { controller.current = null; setRunning(false); }
  }
  async function save() {
    setSaving(true);
    try {
      await api.post('/notes', { title: language + ' practice', content: drafts[language], tags: ['code-lab', language] });
      toast.success('Saved to your notebooks.');
    } catch (error) { toast.error(String(error)); }
    finally { setSaving(false); }
  }
  return <section className="desk-page space-y-5 max-w-6xl w-full mx-auto p-5">
    {!isAuthenticated && <Link className="text-primary" to="/">YuviStack / Study desk</Link>}
    <header className="desk-heading flex items-end justify-between"><div><h1 className="text-4xl">{isAuthenticated ? 'Code lab' : 'Online code compiler'}</h1><p className="mt-2 text-muted-foreground">Run Python, JavaScript, Java, C or C++ in your browser. Choose a language, edit the example and select Run code to see the output.</p></div>
      <label>Language<Select disabled={running} value={language} onChange={e => { setLanguage(e.target.value as Language); setOutput(''); }}>{Object.keys(examples).map(name => <option key={name}>{name}</option>)}</Select></label>
    </header>
    <div className="lab-grid"><div className="lab-editor"><label htmlFor="program" className="block mb-4 font-mono text-sm text-violet-200">{filenames[language]}</label>
      <textarea id="program" spellCheck={false} maxLength={100000} value={drafts[language]} onChange={e => setDrafts({ ...drafts, [language]: e.target.value })} />
    </div><Card className="p-5 space-y-4"><label className="block font-semibold" htmlFor="stdin">Program input</label>
      <textarea id="stdin" className="study-input" rows={3} maxLength={16000} value={input} placeholder={language === 'Python' ? 'One line per input() call' : language === 'JavaScript' ? 'One line per readline() call' : 'Standard input, if needed'} onChange={e => setInput(e.target.value)} />
      <div className="flex flex-wrap gap-2">{running ? <Button onClick={() => controller.current?.abort()}><Square size={15}/>Stop</Button> : <Button onClick={run}><Play size={15}/>Run code</Button>}
      {isAuthenticated ? <Button variant="outline" disabled={saving || !drafts[language].trim()} onClick={save}><Save size={15}/>Save to notes</Button> : <Link className="btn-ghost" to="/register">Register to save</Link>}</div>
      {isAuthenticated && <Link className="block text-sm text-primary" to="/tutor" state={{debug:
        'Debug and explain this '+language+' code. Show the corrected code and a test case.\n'+drafts[language].slice(0,4800)+'\nOutput: '+output.slice(0,900)
      }}>Review with DEVI →</Link>}
      <h2>Output</h2><pre className="lab-output text-sm" aria-live="polite">{running ? 'Running…' : output || 'Run your program to see its output.'}</pre>
    </Card></div>
  </section>;
}
