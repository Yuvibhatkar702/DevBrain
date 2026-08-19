import React, { useState, useRef, useEffect } from 'react';
import { X, Send, User, Loader2, Mic, MicOff } from 'lucide-react';
import api from '../lib/api';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { motion, AnimatePresence } from 'framer-motion';

interface AiChatWidgetProps {
  topicId: string;
  inline?: boolean;
}

// Speech Recognition types
interface SpeechRecognitionEvent {
  results: { [key: number]: { [key: number]: { transcript: string } }; length: number };
  resultIndex: number;
}

const TypewriterMarkdown: React.FC<{ content: string; isLast: boolean }> = ({ content, isLast }) => {
  const [displayed, setDisplayed] = useState(isLast ? '' : content);

  useEffect(() => {
    if (!isLast) {
      setDisplayed(content);
      return;
    }

    setDisplayed('');
    // Split by words/tokens to simulate typing words at a time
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
    }, 20); // 20ms per token/word is a good reading speed

    return () => clearInterval(timer);
  }, [content, isLast]);

  return <ReactMarkdown remarkPlugins={[remarkGfm]}>{displayed}</ReactMarkdown>;
};

export const AiChatWidget: React.FC<AiChatWidgetProps> = ({ topicId, inline = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{role: 'user' | 'ai', content: string}[]>([
    { role: 'ai', content: "Namaste! 🙏 I'm **DEVI**, your personal AI tutor. I can help you in **English**, **Hindi**, and **Marathi**.\n\nAsk me anything about this topic — type or tap the 🎤 mic to speak!" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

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

  // Initial scroll on open
  useEffect(() => {
    if (isOpen || inline) scrollToBottom();
  }, [isOpen, inline]);


  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      // Support Hindi, English, Marathi
      recognition.lang = 'en-IN';

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setInput(transcript);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch {}
      }
    };
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in your browser. Please use Chrome.');
      return;
    }
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch {
        setIsListening(false);
      }
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    // Stop listening if active
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }

    const newMessages = [...messages, { role: 'user' as const, content: input.trim() }];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      const res: any = await api.post(`/topics/${topicId}/chat`, { messages: newMessages });
      if (res?.success && res?.data?.reply) {
        setMessages([...newMessages, { role: 'ai', content: res.data.reply }]);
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

  const deviAvatar = (size: string = 'w-8 h-8') => (
    <img
      src="/devi-avatar.png"
      alt="YuviStack AI Tutor DEVI Avatar"
      className={`${size} rounded-full object-cover ring-2 ring-purple-500/30`}
    />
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
            <h3 className="font-bold text-sm sm:text-base bg-gradient-to-r from-purple-600 to-pink-600 dark:from-purple-400 dark:to-pink-400 bg-clip-text text-transparent">DEVI</h3>
            <p className="text-[11px] text-muted-foreground flex items-center gap-1 font-medium">
              <span className="text-emerald-500 font-bold">Online</span> • EN / HI / MR
            </p>
          </div>
        </div>
        <button onClick={() => setIsOpen(false)} className="p-1.5 hover:bg-slate-100 dark:hover:bg-muted/80 rounded-full text-muted-foreground hover:text-foreground transition-all hover:scale-105 active:scale-95">
          <X className="w-4 h-4" />
        </button>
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
              <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed overflow-hidden shadow-sm ${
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
                <span className="text-xs font-medium text-slate-600 dark:text-muted-foreground animate-pulse">DEVI is thinking...</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={messagesEndRef} className="h-1" />
      </div>

      {/* Input Area */}
      <div className="p-2.5 px-3 border-t border-slate-200/80 dark:border-border/50 bg-white/95 dark:bg-card/95 backdrop-blur-md shrink-0">
        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-muted/40 rounded-xl p-1 shadow-inner border border-slate-200/90 dark:border-border/50 focus-within:border-purple-500 focus-within:bg-white dark:focus-within:bg-muted/60 focus-within:ring-2 focus-within:ring-purple-500/20 transition-all">
          {/* Mic Button */}
          <button
            onClick={toggleListening}
            className={`p-2 rounded-lg transition-all shrink-0 ${isListening
              ? 'bg-red-500 text-white animate-pulse shadow-md shadow-red-500/30 scale-105'
              : 'text-slate-500 dark:text-muted-foreground hover:text-purple-600 dark:hover:text-purple-400 hover:bg-purple-500/10'
            }`}
            title={isListening ? 'Stop recording' : 'Speak to DEVI'}
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>

          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder={isListening ? "Listening... 🎤" : "Ask DEVI anything..."}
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
          className="fixed bottom-6 right-6 md:bottom-10 md:right-10 w-14 h-14 rounded-full shadow-lg hover:shadow-xl hover:shadow-purple-500/20 transition-shadow flex items-center justify-center z-50 ring-2 ring-purple-500/50 hover:ring-purple-400 overflow-hidden"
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
