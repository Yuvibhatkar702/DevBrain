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

    const chunkSize = Math.max(4, Math.ceil(tokens.length / 24));
    let i = 0;
    const timer = setInterval(() => {
      if (i < tokens.length) {
        const nextSlice = tokens.slice(i, i + chunkSize).join('');
        setDisplayed((prev) => (prev || '') + nextSlice);
        i += chunkSize;
      } else {
        clearInterval(timer);
      }
    }, 12);

    return () => clearInterval(timer);
  }, [content, isLast]);

  return <ReactMarkdown remarkPlugins={[remarkGfm]}>{displayed}</ReactMarkdown>;
};

export const AiChatWidget: React.FC<AiChatWidgetProps> = ({
  topicId,
  topicTitle = '',
  phaseName = '',
  inline = false,
  onInsertNotes,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'ai'; content: string }[]>([
    {
      role: 'ai',
      content: `Hello! I'm **DEVI**, your AI mentor for **${topicTitle || 'this topic'}**${phaseName ? ` (${phaseName})` : ''}.\n\nSelect a quick prompt below or ask any question.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages([
      {
        role: 'ai',
        content: `Hello! I'm **DEVI**, your AI mentor for **${topicTitle || 'this topic'}**${phaseName ? ` (${phaseName})` : ''}.\n\nSelect a quick prompt below or ask any question.`,
      },
    ]);
    setInput('');
  }, [topicId, topicTitle, phaseName]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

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

  const handleSendText = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const newMessages = [...messages, { role: 'user' as const, content: textToSend.trim() }];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      const payloadMessages = newMessages.slice(1).slice(-8);
      const res: any = await api.post(`/topics/${topicId}/chat`, { messages: payloadMessages });
      if (res?.success && res?.data?.reply) {
        const replyText = res.data.reply;
        setMessages([...newMessages, { role: 'ai' as const, content: replyText }]);
      } else {
        throw new Error(res?.message || 'Invalid response');
      }
    } catch (error: any) {
      console.error('Chat error:', error);
      setMessages([
        ...newMessages,
        { role: 'ai', content: `Sorry, I couldn't respond. ${error?.message || 'Please try again.'}` },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = () => {
    handleSendText(input);
  };

  const deviAvatar = (size: string = 'w-6 h-6') => (
    <img
      src="/devi-avatar.png"
      alt="DEVI AI Mentor"
      className={`${size} rounded-full object-cover border border-border shrink-0`}
    />
  );

  const quickPrompts = [
    {
      label: 'Easy Explanation',
      prompt: `Please explain "${topicTitle || 'this topic'}" in simple, beginner-friendly terms.`,
      featured: true,
    },
    {
      label: 'Definition',
      prompt: `Please explain the concise definition and core purpose of "${topicTitle || 'this topic'}" in 2-3 clear sentences.`,
    },
    {
      label: 'Key Points',
      prompt: `Please provide the essential Key Points, core mechanisms, best practices, and edge cases for "${topicTitle || 'this topic'}" in bullet points.`,
    },
    {
      label: 'Practice Q&A',
      prompt: `Please provide the top technical Interview Questions & Answers with expert explanations for "${topicTitle || 'this topic'}".`,
    },
  ];

  const chatContent = (
    <div className="flex flex-col h-full w-full bg-background text-foreground">
      {/* Compact Header */}
      <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-border bg-card shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="relative">
            {deviAvatar('w-7 h-7')}
            <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-card" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="font-sans font-semibold text-xs text-foreground tracking-tight">DEVI</h3>
              <span className="text-[10px] px-1.5 py-0.25 rounded-md font-medium bg-muted text-muted-foreground border border-border">
                AI Mentor
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground leading-tight">
              <span className="text-emerald-600 dark:text-emerald-400 font-medium">Online</span> · Study Assistant
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen(false)}
          aria-label="Close AI assistant"
          className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-3.5 py-3 flex flex-col gap-3 custom-scrollbar bg-muted/20">
        <AnimatePresence initial={false}>
          {messages.map((msg, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.16, ease: 'easeOut' }}
              className={`flex gap-2 w-full ${msg.role === 'user' ? 'justify-end flex-row-reverse' : 'justify-start'}`}
            >
              <div className="shrink-0 mt-0.5">
                {msg.role === 'user' ? (
                  <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                    <User className="w-3 h-3" />
                  </div>
                ) : (
                  deviAvatar('w-6 h-6')
                )}
              </div>

              <div
                className={`rounded-xl px-3 py-2 text-[13px] leading-relaxed overflow-hidden ${
                  msg.role === 'user'
                    ? 'bg-primary text-primary-foreground rounded-tr-sm max-w-[82%]'
                    : 'flex-1 min-w-0 bg-card text-card-foreground rounded-tl-sm border border-border shadow-xs prose prose-sm dark:prose-invert max-w-none [&_p]:my-1 [&_p]:text-[13px] [&_li]:text-[13px] [&_ul]:my-1 [&_ol]:my-1 [&_code]:text-[11.5px] [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:rounded [&_pre]:overflow-x-auto [&_pre]:max-w-full [&_pre]:text-xs'
                }`}
              >
                {msg.role === 'user' ? (
                  msg.content
                ) : idx === 0 ? (
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                ) : (
                  <TypewriterMarkdown content={msg.content} isLast={idx === messages.length - 1} />
                )}

                {msg.role === 'ai' && (
                  <div className="mt-2 pt-1.5 border-t border-border/60 flex items-center gap-1.5 text-[11px] not-prose">
                    {onInsertNotes && idx > 0 && (
                      <button
                        type="button"
                        onClick={() => onInsertNotes(msg.content, 'append')}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-primary/10 hover:bg-primary/15 text-primary border border-primary/20 transition-colors font-medium cursor-pointer"
                        title="Insert into notes editor"
                      >
                        <FileText className="w-3 h-3" />
                        <span>Write to Notes</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(msg.content);
                        setCopiedIdx(idx);
                        setTimeout(() => setCopiedIdx(null), 2000);
                      }}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                      title="Copy to clipboard"
                    >
                      {copiedIdx === idx ? (
                        <Check className="w-3 h-3 text-emerald-500" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      <span>{copiedIdx === idx ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          ))}

          {isLoading && (
            <motion.div
              key="loading"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.1 } }}
              className="flex gap-2 max-w-[82%]"
            >
              <div className="shrink-0 mt-0.5">{deviAvatar('w-6 h-6')}</div>
              <div className="rounded-xl rounded-tl-sm px-3 py-2 bg-card border border-border text-foreground flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
                <span className="text-xs text-muted-foreground">Thinking...</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={messagesEndRef} className="h-1" />
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap items-center gap-1.5 px-3 pt-2 pb-1.5 bg-card border-t border-border">
        {quickPrompts.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => handleSendText(item.prompt)}
            disabled={isLoading}
            className={`px-2 py-1 rounded-md text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer disabled:opacity-50 ${
              item.featured
                ? 'bg-primary/10 hover:bg-primary/15 text-primary border border-primary/20 inline-flex items-center gap-1'
                : 'bg-muted/60 hover:bg-muted text-muted-foreground hover:text-foreground border border-border'
            }`}
          >
            {item.featured && <Sparkles className="w-2.5 h-2.5" />}
            {item.label}
          </button>
        ))}
      </div>

      {/* Input Area */}
      <div className="p-2.5 px-3 bg-card shrink-0">
        <div className="flex items-center gap-1.5 bg-background rounded-lg p-1 border border-border transition-colors">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Ask DEVI anything..."
            className="flex-1 bg-transparent border-none !outline-none focus:!outline-none focus-visible:!outline-none focus:ring-0 resize-none max-h-24 min-h-[32px] text-[13px] py-1.5 px-2 text-foreground placeholder:text-muted-foreground/70 custom-scrollbar"
            rows={1}
          />

          <button
            type="button"
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            aria-label="Send message"
            className="p-1.5 bg-primary text-primary-foreground rounded-md hover:opacity-90 disabled:opacity-40 transition-opacity shrink-0 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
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
          transition={{ type: 'spring', stiffness: 320, damping: 22 }}
          onClick={() => setIsOpen(true)}
          aria-label="Open DEVI AI Mentor"
          className="fixed bottom-20 right-4 sm:bottom-6 sm:right-6 md:bottom-8 md:right-8 w-11 h-11 rounded-full shadow-lg hover:shadow-xl transition-shadow flex items-center justify-center z-50 ring-2 ring-primary/40 hover:ring-primary overflow-hidden bg-card"
        >
          <img src="/devi-avatar.png" alt="Ask YuviStack AI Tutor DEVI" className="w-full h-full object-cover" />
        </motion.button>
      )}

      {isOpen && inline && (
        <motion.div
          key="inline"
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 410, opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 32 }}
          className="h-full bg-background border-l border-border flex flex-col overflow-hidden shrink-0 shadow-xl relative z-40"
        >
          <div className="w-[410px] h-full flex flex-col">{chatContent}</div>
        </motion.div>
      )}

      {isOpen && !inline && (
        <motion.div
          key="floating"
          initial={{ scale: 0.94, opacity: 0, y: 16, originX: 1, originY: 1 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.94, opacity: 0, y: 16 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          className="fixed bottom-6 right-6 md:bottom-8 md:right-8 w-[92vw] md:w-[400px] h-[560px] max-h-[82vh] bg-background border border-border shadow-2xl rounded-xl flex flex-col z-50 overflow-hidden"
        >
          {chatContent}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
