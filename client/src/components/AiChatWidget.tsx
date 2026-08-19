import React, { useState, useRef, useEffect } from 'react';
import { X, Send, User, Loader2, Sparkles, FileText, Copy, Check } from 'lucide-react';
import api from '../lib/api';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { motion, AnimatePresence } from 'framer-motion';

interface AiChatWidgetProps {
  topicId: string;
  topicTitle?: string;
  phaseName?: string;
  subjectName?: string;
  inline?: boolean;
  onInsertNotes?: (content: string, mode?: 'append' | 'replace') => void;
}

const TypewriterMarkdown: React.FC<{ content: string; isLast: boolean }> = ({ content, isLast }) => {
  const [displayed, setDisplayed] = useState(isLast ? '' : content);

  useEffect(() => {
    if (!isLast) {
      setDisplayed(content);
      return;
    }

    setDisplayed('');
    const tokens = content.match(/(\S+\s*|\s+)/g) || [];
    if (tokens.length === 0) {
      setDisplayed(content);
      return;
    }

    let i = 0;
    const timer = setInterval(() => {
      if (i < tokens.length) {
        const nextToken = tokens[i];
        if (nextToken !== undefined) {
          setDisplayed(prev => (prev || '') + nextToken);
        }
        i++;
      } else {
        clearInterval(timer);
      }
    }, 20);

    return () => clearInterval(timer);
  }, [content, isLast]);

  return <ReactMarkdown remarkPlugins={[remarkGfm]}>{displayed}</ReactMarkdown>;
};

export const AiChatWidget: React.FC<AiChatWidgetProps> = ({ 
  topicId, 
  topicTitle = '', 
  phaseName = '', 
  subjectName = '', 
  inline = false, 
  onInsertNotes
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{role: 'user' | 'ai', content: string}[]>([
    { 
      role: 'ai', 
      content: `Namaste! 🙏 I'm **DEVI**, your AI mentor for **${topicTitle || 'this topic'}**${phaseName ? ` (${phaseName})` : ''}.\n\nChoose an action below to generate notes or ask me anything!` 
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Whenever active topic changes, reset conversation and prime DEVI for the new topic
  useEffect(() => {
    setMessages([
      { 
        role: 'ai', 
        content: `Namaste! 🙏 I'm **DEVI**, your AI mentor for **${topicTitle || 'this topic'}**${phaseName ? ` (${phaseName})` : ''}.\n\nChoose an option below to generate structured notes or ask any question!` 
      }
    ]);
    setInput('');
  }, [topicId, topicTitle, phaseName]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Only scroll to bottom initially or when user sends a message
  useEffect(() => {
    if (isOpen || inline) {
      if (messages[messages.length - 1]?.role === 'user') {
        scrollToBottom();
      }
    }
  }, [messages, isOpen, inline]);

  useEffect(() => {
    if (isOpen || inline) scrollToBottom();
  }, [isOpen, inline]);

  // Send message implementation
  const handleSendText = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const newMessages = [...messages, { role: 'user' as const, content: textToSend.trim() }];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      const res: any = await api.post(`/topics/${topicId}/chat`, { messages: newMessages });
      if (res?.success && res?.data?.reply) {
        const replyText = res.data.reply;
        const updated = [...newMessages, { role: 'ai' as const, content: replyText }];
        setMessages(updated);
      } else {
        throw new Error(res?.message || "Invalid response");
      }
    } catch (error: any) {
      console.error("Chat error:", error);
      setMessages([...newMessages, { role: 'ai', content: `Sorry, I couldn't respond. ${error?.message || 'Please try again.'}` }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = () => {
    handleSendText(input);
  };

  const deviAvatar = (size: string = 'w-8 h-8') => (
    <div className="relative shrink-0">
      <img
        src="/devi-avatar.png"
        alt="YuviStack AI Tutor DEVI Avatar"
        className={`${size} rounded-full object-cover ring-2 ring-purple-500/30`}
      />
    </div>
  );

  const chatContent = (
    <div className="flex flex-col h-full w-full bg-white dark:bg-card">
      {/* Header */}
      <div className="flex items-center justify-between p-3.5 border-b border-slate-200/80 dark:border-border/50 bg-white/90 dark:bg-card/80 backdrop-blur-md shrink-0 z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="relative">
            {deviAvatar('w-9 h-9')}
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white dark:border-card"></span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-sm sm:text-base bg-gradient-to-r from-purple-600 to-pink-600 dark:from-purple-400 dark:to-pink-400 bg-clip-text text-transparent">DEVI</h3>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full font-bold bg-purple-100 dark:bg-purple-950/60 text-purple-600 dark:text-purple-300 border border-purple-200 dark:border-purple-800/40">
                AI Mentor
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground flex items-center gap-1 font-medium">
              <span className="text-emerald-500 font-bold">Online</span> • Smart Study Assistant
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Close */}
          <button onClick={() => setIsOpen(false)} className="p-1.5 hover:bg-slate-100 dark:hover:bg-muted/80 rounded-full text-muted-foreground hover:text-foreground transition-all">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 flex flex-col gap-5 custom-scrollbar bg-slate-50/60 dark:bg-transparent">
        <AnimatePresence initial={false}>
          {messages.map((msg, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 15, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
              className={`flex gap-2.5 w-full ${msg.role === 'user' ? 'justify-end flex-row-reverse' : 'justify-start'}`}
            >
              <div className="shrink-0 mt-1">
                {msg.role === 'user'
                  ? <div className="w-7 h-7 rounded-full bg-gradient-to-br from-purple-600 to-primary text-white flex items-center justify-center shadow-sm"><User className="w-3.5 h-3.5" /></div>
                  : deviAvatar('w-7 h-7')
                }
              </div>
              <div className={`group relative rounded-2xl px-4 py-3 text-sm leading-relaxed overflow-hidden shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-gradient-to-br from-purple-600 to-primary text-white rounded-tr-sm border border-purple-500/20 max-w-[85%]' 
                  : 'flex-1 min-w-0 bg-white dark:bg-card/80 backdrop-blur-sm rounded-tl-sm text-slate-800 dark:text-foreground border border-slate-200/90 dark:border-border/50 prose prose-sm dark:prose-invert max-w-none [&_p]:my-1 [&_ul]:my-1 [&_ol]:my-1 [&_code]:text-xs [&_code]:bg-slate-100 dark:[&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_pre]:overflow-x-auto [&_pre]:max-w-full'
              }`}>
                {msg.role === 'user' ? (
                  msg.content
                ) : idx === 0 ? (
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                ) : (
                  <TypewriterMarkdown content={msg.content} isLast={idx === messages.length - 1} />
                )}

                {/* Action Bar for AI answers */}
                {msg.role === 'ai' && (
                  <div className="mt-2.5 pt-2 border-t border-slate-200/60 dark:border-border/40 flex flex-wrap items-center justify-between gap-1.5 text-[11px] not-prose">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {onInsertNotes && idx > 0 && (
                        <button
                          onClick={() => onInsertNotes(msg.content, 'append')}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 text-purple-600 dark:text-purple-400 border border-purple-500/20 transition-all font-semibold shadow-sm hover:scale-105 active:scale-95 cursor-pointer"
                          title="Directly write these notes into your text editor"
                        >
                          <FileText className="w-3 h-3" />
                          <span>Write to Notes</span>
                        </button>
                      )}

                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(msg.content);
                          setCopiedIdx(idx);
                          setTimeout(() => setCopiedIdx(null), 2000);
                        }}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                        title="Copy to clipboard"
                      >
                        {copiedIdx === idx ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedIdx === idx ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>

                    <span className="text-[10px] text-muted-foreground/60 flex items-center gap-1">
                      <Sparkles className="w-2.5 h-2.5 text-purple-400" /> DEVI AI
                    </span>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
          {isLoading && (
            <motion.div
              key="loading"
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.1 } }}
              className="flex gap-2.5 max-w-[85%]"
            >
              <div className="shrink-0 mt-1">{deviAvatar('w-7 h-7')}</div>
              <div className="rounded-2xl rounded-tl-sm px-4 py-3 bg-white dark:bg-card/80 backdrop-blur-sm border border-slate-200/90 dark:border-border/50 shadow-sm text-foreground flex items-center gap-2.5">
                <Loader2 className="w-4 h-4 animate-spin text-purple-600 dark:text-purple-400" />
                <span className="text-xs font-medium text-slate-600 dark:text-muted-foreground animate-pulse">DEVI is writing / thinking...</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={messagesEndRef} className="h-1" />
      </div>

      {/* Quick AI Action Chips: Definition, Key Points, Real-Life Example, Interview Q&A + Master Write Complete Note */}
      <div className="flex items-center gap-1.5 overflow-x-auto custom-scrollbar px-3 pt-2 pb-1.5 bg-white/95 dark:bg-card/95 border-t border-slate-200/60 dark:border-border/30">
        <button
          onClick={() => handleSendText(`Please write complete, interview-focused study notes for "${topicTitle || 'this topic'}" with:\n- 📌 Definition\n- ⚡ Key Points\n- 💡 Real-Life Example\n- 🎯 Interview Q&A`)}
          disabled={isLoading}
          className="px-2.5 py-1 rounded-full bg-purple-500/15 hover:bg-purple-500/25 text-purple-600 dark:text-purple-400 border border-purple-500/30 text-[11px] font-bold whitespace-nowrap transition-all shrink-0 hover:scale-105 active:scale-95 cursor-pointer flex items-center gap-1 shadow-sm"
        >
          <FileText className="w-3 h-3 text-purple-500" /> Write Complete Note
        </button>
        <button
          onClick={() => handleSendText(`Please explain the concise, interview-ready Definition and core purpose of "${topicTitle || 'this topic'}" in 2-3 clear sentences.`)}
          disabled={isLoading}
          className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-muted/60 dark:hover:bg-muted text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-border/60 text-[11px] font-semibold whitespace-nowrap transition-all shrink-0 hover:scale-105 active:scale-95 cursor-pointer flex items-center gap-1"
        >
          📌 Definition
        </button>
        <button
          onClick={() => handleSendText(`Please provide the essential Key Points, core mechanisms, best practices, and edge cases for "${topicTitle || 'this topic'}" in bullet points.`)}
          disabled={isLoading}
          className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-muted/60 dark:hover:bg-muted text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-border/60 text-[11px] font-semibold whitespace-nowrap transition-all shrink-0 hover:scale-105 active:scale-95 cursor-pointer flex items-center gap-1"
        >
          ⚡ Key Points
        </button>
        <button
          onClick={() => handleSendText(`Please provide a practical Real-Life Example and clean, minimal working code snippet for "${topicTitle || 'this topic'}" with brief explanations.`)}
          disabled={isLoading}
          className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-muted/60 dark:hover:bg-muted text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-border/60 text-[11px] font-semibold whitespace-nowrap transition-all shrink-0 hover:scale-105 active:scale-95 cursor-pointer flex items-center gap-1"
        >
          💡 Real-Life Example
        </button>
        <button
          onClick={() => handleSendText(`Please provide the top technical Interview Questions & Answers with expert explanations for "${topicTitle || 'this topic'}".`)}
          disabled={isLoading}
          className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-muted/60 dark:hover:bg-muted text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-border/60 text-[11px] font-semibold whitespace-nowrap transition-all shrink-0 hover:scale-105 active:scale-95 cursor-pointer flex items-center gap-1"
        >
          🎯 Interview Q&A
        </button>
      </div>

      {/* Input Area */}
      <div className="p-2.5 px-3 bg-white/95 dark:bg-card/95 backdrop-blur-md shrink-0">
        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-muted/40 rounded-xl p-1 shadow-inner border border-slate-200/90 dark:border-border/50 focus-within:border-purple-500 focus-within:bg-white dark:focus-within:bg-muted/60 focus-within:ring-2 focus-within:ring-purple-500/20 transition-all">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Ask DEVI anything or choose an option above..."
            className="flex-1 bg-transparent border-none outline-none focus:outline-none focus:ring-0 resize-none max-h-24 min-h-[34px] text-xs sm:text-sm py-1.5 px-2.5 text-slate-900 dark:text-foreground placeholder:text-slate-400 dark:placeholder:text-muted-foreground/60 custom-scrollbar"
            rows={1}
          />

          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="p-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-500 hover:to-pink-500 disabled:opacity-40 transition-all shrink-0 shadow-sm hover:shadow-purple-500/25 active:scale-95"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.button
          key="fab"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          onClick={() => setIsOpen(true)}
          className="fixed bottom-20 right-4 sm:bottom-6 sm:right-6 md:bottom-10 md:right-10 w-12 h-12 sm:w-14 sm:h-14 rounded-full shadow-lg hover:shadow-xl hover:shadow-purple-500/20 transition-shadow flex items-center justify-center z-50 ring-2 ring-purple-500/50 hover:ring-purple-400 overflow-hidden"
        >
          <img src="/devi-avatar.png" alt="Ask YuviStack AI Tutor DEVI" className="w-full h-full object-cover" />
        </motion.button>
      )}

      {isOpen && inline && (
        <motion.div
          key="inline"
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 480, opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="h-full bg-white dark:bg-card border-l border-slate-200 dark:border-border flex flex-col overflow-hidden shrink-0 shadow-2xl relative z-40"
        >
          <div className="w-[480px] h-full flex flex-col">
            {chatContent}
          </div>
        </motion.div>
      )}

      {isOpen && !inline && (
        <motion.div
          key="floating"
          initial={{ scale: 0.9, opacity: 0, y: 20, originX: 1, originY: 1 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
          className="fixed bottom-6 right-6 md:bottom-10 md:right-10 w-[92vw] md:w-[460px] h-[620px] max-h-[85vh] bg-white dark:bg-card border border-slate-200 dark:border-border shadow-2xl rounded-2xl flex flex-col z-50 overflow-hidden"
        >
          {chatContent}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
