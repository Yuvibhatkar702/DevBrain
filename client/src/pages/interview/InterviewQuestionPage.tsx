import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Save, Check, Clock } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { Button, Badge } from '@/components/ui';

export default function InterviewQuestionPage() {
  const { id } = useParams();

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex h-[calc(100vh-4rem)] flex-col space-y-4 p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/interview" className="text-muted-foreground hover:text-foreground"><ArrowLeft className="h-5 w-5" /></Link>
          <div className="flex gap-2">
            <Badge variant="secondary">Technical</Badge>
            <Badge variant="outline">Medium</Badge>
            <Badge variant="outline">Google</Badge>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm"><Clock className="mr-2 h-4 w-4" /> Needs Review</Button>
          <Button size="sm"><Save className="mr-2 h-4 w-4" /> Save</Button>
        </div>
      </div>

      <h1 className="text-2xl font-bold">Explain closures in JavaScript and provide an example.</h1>

      <div className="grid flex-1 gap-6 md:grid-cols-2">
        <div className="flex flex-col rounded-md border bg-card">
          <div className="border-b bg-muted/50 p-3 font-semibold">Official Answer</div>
          <div className="prose prose-invert flex-1 overflow-auto p-4 max-w-none">
            <p>A closure is the combination of a function bundled together (enclosed) with references to its surrounding state (the lexical environment). In other words, a closure gives you access to an outer function's scope from an inner function.</p>
            <pre><code>{`function makeFunc() {
  const name = 'Mozilla';
  function displayName() {
    console.log(name);
  }
  return displayName;
}

const myFunc = makeFunc();
myFunc();`}</code></pre>
          </div>
        </div>

        <div className="flex flex-col rounded-md border bg-card">
          <div className="border-b bg-muted/50 p-3 font-semibold">Your Answer / Notes</div>
          <textarea 
            className="flex-1 resize-none bg-transparent p-4 focus:outline-none"
            placeholder="Write your personal answer or notes here..."
            defaultValue="A closure is when a function remembers the variables from its outer scope even after the outer function has returned."
          />
        </div>
      </div>
    </motion.div>
  );
}