import React, { useState, useRef, useEffect } from 'react';
import { X, Send, User, Loader2, Mic, MicOff } from 'lucide-react';
import api from '../lib/api';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface AiChatWidgetProps {
  topicId: string;
  inline?: boolean;
}

// Speech Recognition types
interface SpeechRecognitionEvent {
  results: { [key: number]: { [key: number]: { transcript: string } }; length: number };
  resultIndex: number;
}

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

  useEffect(() => {
    if (isOpen || inline) scrollToBottom();
  }, [messages, isOpen, inline]);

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
      alt="DEVI"
      className={`${size} rounded-full object-cover ring-2 ring-purple-500/30`}
    />
  );

  const chatContent = (
    <div className={`flex flex-col ${inline ? 'h-full' : ''}`}>
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-border bg-gradient-to-r from-purple-900/20 to-pink-900/20 shrink-0">
        <div className="flex items-center gap-2.5">
          {deviAvatar('w-9 h-9')}
          <div>
            <h3 className="font-bold text-sm bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">DEVI</h3>
            <p className="text-[10px] text-emerald-500 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> Online • EN / HI / MR
            </p>
          </div>
        </div>
        {!inline && (
          <button onClick={() => setIsOpen(false)} className="p-1.5 hover:bg-muted rounded-lg text-muted-foreground transition-colors">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 custom-scrollbar">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex gap-2.5 max-w-[95%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}>
            <div className="shrink-0 mt-1">
              {msg.role === 'user'
                ? <div className="w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center"><User className="w-3.5 h-3.5" /></div>
                : deviAvatar('w-7 h-7')
              }
            </div>
            <div className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed overflow-hidden min-w-0 ${msg.role === 'user' ? 'bg-primary text-primary-foreground rounded-tr-sm' : 'bg-muted rounded-tl-sm text-foreground prose prose-sm dark:prose-invert max-w-none [&_p]:my-1 [&_ul]:my-1 [&_ol]:my-1 [&_code]:text-xs [&_pre]:overflow-x-auto [&_pre]:max-w-full'}`}>
              {msg.role === 'user' ? (
                msg.content
              ) : (
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {msg.content}
                </ReactMarkdown>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-2.5 max-w-[88%]">
            <div className="shrink-0 mt-1">{deviAvatar('w-7 h-7')}</div>
            <div className="rounded-2xl rounded-tl-sm px-4 py-3 bg-muted text-foreground flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-purple-500" />
              <span className="text-xs text-muted-foreground">DEVI is thinking...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-3 border-t border-border bg-background shrink-0">
        <div className="flex items-end gap-2 bg-muted rounded-xl p-1 shadow-sm border border-border/50 focus-within:border-purple-500/50 transition-colors">
          {/* Mic Button */}
          <button
            onClick={toggleListening}
            className={`p-2.5 rounded-lg transition-all shrink-0 mb-0.5 ml-0.5 ${isListening
              ? 'bg-red-500 text-white animate-pulse shadow-lg shadow-red-500/30'
              : 'text-muted-foreground hover:text-purple-500 hover:bg-purple-500/10'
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
            placeholder={isListening ? "Listening... 🎤" : "Ask DEVI a question..."}
            className="flex-1 bg-transparent border-none focus:ring-0 resize-none max-h-32 min-h-[40px] text-sm py-2 px-2 custom-scrollbar"
            rows={1}
          />

          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="p-2.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-500 hover:to-pink-500 disabled:opacity-40 transition-all shrink-0 mb-0.5 mr-0.5 shadow-sm"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  // Always show FAB if closed
  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 md:bottom-10 md:right-10 w-14 h-14 rounded-full shadow-lg hover:shadow-xl hover:shadow-purple-500/20 transition-all flex items-center justify-center z-50 ring-2 ring-purple-500/50 hover:ring-purple-400 hover:scale-110 overflow-hidden"
      >
        <img src="/devi-avatar.png" alt="Ask DEVI" className="w-full h-full object-cover" />
      </button>
    );
  }

  // INLINE MODE (takes up space in flex container)
  if (inline) {
    return (
      <div className="h-full bg-card border-l border-border flex flex-col overflow-hidden w-[400px] shrink-0 shadow-2xl relative z-40">
        {chatContent}
      </div>
    );
  }

  // FLOATING MODE
  return (
    <div className="fixed bottom-6 right-6 md:bottom-10 md:right-10 w-[92vw] md:w-[420px] h-[600px] max-h-[85vh] bg-card border border-border shadow-2xl rounded-2xl flex flex-col z-50 overflow-hidden">
      {chatContent}
    </div>
  );
};
