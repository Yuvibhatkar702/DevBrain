import React, { useState, useEffect } from 'react';
import { Folder, Database, Code2, Cpu, Server, Plus, Sparkles, BookOpen, Activity } from 'lucide-react';
import { getMockSyllabus, saveMockSyllabus, type Subject } from '../../data/syllabus';
import { useNavigate } from 'react-router-dom';

export default function DashboardPage() {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState<Subject[]>([]);

  useEffect(() => {
    setSubjects(getMockSyllabus());
  }, []);

  const getIcon = (type: string) => {
    switch(type) {
      case 'react': return <Code2 className="h-6 w-6 text-white" />;
      case 'node': return <Server className="h-6 w-6 text-white" />;
      case 'database': return <Database className="h-6 w-6 text-white" />;
      case 'algo': return <Cpu className="h-6 w-6 text-white" />;
      case 'architecture': return <Folder className="h-6 w-6 text-white" />;
      default: return <Folder className="h-6 w-6 text-white" />;
    }
  };

  const openSubject = (subjectId: string) => {
    navigate(`/subjects/${subjectId}`);
  };

  const totalTopics = subjects.reduce((sum, s) => sum + s.topics.length, 0);
  const completedTopics = subjects.reduce((sum, s) => sum + s.topics.filter(t => t.completed).length, 0);

  return (
    <div className="relative min-h-screen w-full overflow-y-auto custom-scrollbar bg-[#0A0A0A]">
      {/* Very subtle top gradient line for elegance */}
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-50" />
      
      <div className="relative z-10 space-y-16 max-w-6xl mx-auto pb-24 p-8 sm:p-12 lg:p-16">
        
        {/* Elegant Minimal Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-10 border-b border-white/5 pb-10">
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-1000 ease-out">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-white mb-4">
              Overview
            </h1>
            <p className="text-[#A1A1AA] text-base max-w-xl font-normal leading-relaxed">
              Your personal syllabus tracker. Manage your progress, review notes, and stay consistent with your learning goals.
            </p>
          </div>
          
          {/* Refined Stats */}
          <div className="flex items-center gap-10 animate-in fade-in duration-1000 delay-300">
            <div className="flex flex-col">
              <span className="text-[10px] font-medium text-[#71717A] uppercase tracking-[0.2em] mb-2">Completion</span>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-medium text-white">{totalTopics > 0 ? Math.round((completedTopics/totalTopics)*100) : 0}%</span>
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-medium text-[#71717A] uppercase tracking-[0.2em] mb-2">Topics</span>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-medium text-white">{completedTopics}</span>
                <span className="text-sm text-[#71717A]">/ {totalTopics}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Subjects Grid */}
        <div>
          <div className="flex items-center justify-between mb-8 animate-in fade-in duration-1000 delay-200">
            <h2 className="text-sm font-medium text-[#A1A1AA] uppercase tracking-widest">Active Subjects</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {subjects.map((subject, idx) => {
              const completedCount = subject.topics.filter(t => t.completed).length;
              const totalCount = subject.topics.length;
              const progress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
              const delay = 300 + (idx * 100);

              return (
                <div 
                  key={subject.id} 
                  className="group relative rounded-xl bg-[#121212] border border-[#27272A] hover:border-[#52525B] transition-all duration-300 cursor-pointer overflow-hidden animate-in fade-in slide-in-from-bottom-4"
                  style={{ animationDelay: `${delay}ms`, animationFillMode: 'backwards' }}
                  onClick={() => openSubject(subject.id)}
                >
                  <div className="p-6 flex flex-col h-full z-10 relative">
                    <div className="flex items-center justify-between mb-6">
                      <div className={`h-10 w-10 rounded-lg flex items-center justify-center shrink-0 ${subject.color} shadow-sm group-hover:scale-105 transition-transform duration-300`}>
                        {getIcon(subject.iconType)}
                      </div>
                      <span className="text-[10px] font-medium text-[#71717A] px-2 py-1 rounded bg-[#18181B] border border-[#27272A]">
                        {totalCount} TOPICS
                      </span>
                    </div>
                    
                    <div className="flex-1 min-w-0 mb-8">
                      <h3 className="text-lg font-medium text-white mb-2 group-hover:text-primary transition-colors truncate">
                        {subject.name}
                      </h3>
                      <p className="text-sm text-[#71717A] line-clamp-2 leading-relaxed">
                        Track your progress and maintain your notes for this subject.
                      </p>
                    </div>

                    <div className="mt-auto">
                      <div className="flex items-center justify-between text-xs mb-2">
                        <span className="font-medium text-[#71717A]">Progress</span>
                        <span className="text-white">{progress}%</span>
                      </div>
                      <div className="h-1 w-full bg-[#27272A] rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-700 ease-out ${progress === 100 ? 'bg-[#10B981]' : 'bg-white'}`}
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Add Subject Card */}
            <div 
              className="group relative rounded-xl bg-transparent border border-dashed border-[#27272A] hover:border-[#52525B] hover:bg-[#121212] transition-all duration-300 cursor-pointer flex flex-col items-center justify-center min-h-[220px] animate-in fade-in slide-in-from-bottom-4"
              style={{ animationDelay: `${300 + subjects.length * 100}ms`, animationFillMode: 'backwards' }}
              onClick={() => {
                const name = prompt("Enter the name of the new subject:");
                if (name && name.trim()) {
                  const colors = ['bg-indigo-600', 'bg-blue-600', 'bg-emerald-600', 'bg-rose-600', 'bg-purple-600', 'bg-amber-600', 'bg-cyan-600'];
                  const randomColor = colors[Math.floor(Math.random() * colors.length)];
                  const newSubject: Subject = {
                    id: `subject-${Date.now()}`,
                    name: name.trim(),
                    color: randomColor,
                    iconType: 'code',
                    topics: []
                  };
                  saveMockSyllabus(newSubject);
                  setSubjects(getMockSyllabus());
                }
              }}
            >
              <div className="h-10 w-10 rounded-full bg-[#18181B] border border-[#27272A] flex items-center justify-center mb-3 group-hover:scale-105 transition-transform duration-300">
                <Plus className="h-4 w-4 text-[#71717A] group-hover:text-white transition-colors" />
              </div>
              <h3 className="text-sm font-medium text-[#A1A1AA] group-hover:text-white transition-colors">Add Subject</h3>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

