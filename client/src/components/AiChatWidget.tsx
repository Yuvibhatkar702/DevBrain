import React, { useState, useRef, useEffect, useCallback } from 'react';
import { X, Send, User, Loader2, Mic, MicOff, Volume2, VolumeX, Square, Sparkles, Radio } from 'lucide-react';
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

const cleanMarkdownForSpeech = (text: string): string => {
  if (!text) return '';
  return text
    // Replace code blocks with brief spoken mention
    .replace(/```[\s\S]*?```/g, ' Code snippet provided in chat. ')
    // Remove inline code ticks
    .replace(/`([^`]+)`/g, '$1')
    // Remove markdown headers
    .replace(/#{1,6}\s+/g, '')
    // Remove bold and italic markers
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)(.*?)\1/g, '$2')
    // Remove links
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    // Remove bullet points
    .replace(/^\s*[-*+]\s+/gm, '')
    // Remove numbered lists markers
    .replace(/^\s*\d+\.\s+/gm, '')
    // Remove emojis that may sound awkward in TTS
    .replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F700}-\u{1F77F}\u{1F780}-\u{1F7FF}\u{1F800}-\u{1F8FF}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '')
    .trim();
};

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

export const AiChatWidget: React.FC<AiChatWidgetProps> = ({ topicId, inline = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{role: 'user' | 'ai', content: string}[]>([
    { role: 'ai', content: "Namaste! 🙏 I'm **DEVI**, your personal AI tutor. I can speak and listen in **Voice-to-Voice** mode.\n\nTap the **Voice Mode** button or mic to talk directly with me!" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [speakingMessageIdx, setSpeakingMessageIdx] = useState<number | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const isVoiceModeRef = useRef(isVoiceMode);
  const isAudioMutedRef = useRef(isAudioMuted);

  useEffect(() => { isVoiceModeRef.current = isVoiceMode; }, [isVoiceMode]);
  useEffect(() => { isAudioMutedRef.current = isAudioMuted; }, [isAudioMuted]);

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

  // Stop speech when closing widget
  useEffect(() => {
    if (!isOpen && !inline) {
      stopSpeaking();
      if (isListening && recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch {}
      }
      setIsVoiceMode(false);
    }
  }, [isOpen, inline, isListening]);

  // Helper to get natural voice
  const getBestVoice = useCallback((): SpeechSynthesisVoice | null => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;

    // Prefer Indian English / Female / Natural sounding voices
    const preferred = voices.find(v => 
      (v.lang.includes('en-IN') || v.lang.includes('hi-IN')) && 
      (v.name.toLowerCase().includes('female') || v.name.toLowerCase().includes('google') || v.name.toLowerCase().includes('samantha') || v.name.toLowerCase().includes('zira'))
    ) || voices.find(v => 
      v.lang.startsWith('en') && 
      (v.name.toLowerCase().includes('female') || v.name.toLowerCase().includes('natural') || v.name.toLowerCase().includes('samantha') || v.name.toLowerCase().includes('zira') || v.name.toLowerCase().includes('jenny') || v.name.toLowerCase().includes('google'))
    ) || voices.find(v => v.lang.startsWith('en')) || voices[0];

    return preferred || null;
  }, []);

  // Text-To-Speech function
  const speakText = useCallback((text: string, msgIdx?: number, onEndCallback?: () => void) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isAudioMutedRef.current) {
      if (onEndCallback) onEndCallback();
      return;
    }

    window.speechSynthesis.cancel();

    const cleanText = cleanMarkdownForSpeech(text);
    if (!cleanText) {
      if (onEndCallback) onEndCallback();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(cleanText);
    const voice = getBestVoice();
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = 'en-US';
    }

    utterance.rate = 1.02; // natural pace
    utterance.pitch = 1.05; // slightly friendly pitch

    utterance.onstart = () => {
      setIsSpeaking(true);
      if (msgIdx !== undefined) setSpeakingMessageIdx(msgIdx);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      setSpeakingMessageIdx(null);
      if (onEndCallback) onEndCallback();

      // If in Voice Mode, automatically resume listening for user's next voice question!
      if (isVoiceModeRef.current && recognitionRef.current) {
        setTimeout(() => {
          if (isVoiceModeRef.current) {
            try {
              recognitionRef.current.start();
              setIsListening(true);
            } catch {}
          }
        }, 500);
      }
    };

    utterance.onerror = () => {
      setIsSpeaking(false);
      setSpeakingMessageIdx(null);
      if (onEndCallback) onEndCallback();
    };

    window.speechSynthesis.speak(utterance);
  }, [getBestVoice]);

  const stopSpeaking = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setSpeakingMessageIdx(null);
    }
  };

  // Preload voices
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
      };
    }
  }, []);

  // Send message implementation
  const handleSendText = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    // Stop speaking and listening before sending
    stopSpeaking();
    if (isListening && recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch {}
      setIsListening(false);
    }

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

        // Auto-speak response in Voice Mode or if audio not muted
        if (isVoiceModeRef.current || !isAudioMutedRef.current) {
          speakText(replyText, updated.length - 1);
        }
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

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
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
        // If in voice mode and we captured input, automatically send it!
        setInput(currentInput => {
          if (isVoiceModeRef.current && currentInput.trim()) {
            handleSendText(currentInput);
          }
          return currentInput;
        });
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
      stopSpeaking();
    };
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in your browser. Please use Google Chrome or Edge.');
      return;
    }
    stopSpeaking();
    if (isListening) {
      try { recognitionRef.current.stop(); } catch {}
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

  const toggleVoiceMode = () => {
    if (isVoiceMode) {
      setIsVoiceMode(false);
      stopSpeaking();
      if (isListening && recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch {}
        setIsListening(false);
      }
    } else {
      setIsVoiceMode(true);
      setIsAudioMuted(false);
      stopSpeaking();
      // Start listening immediately
      if (recognitionRef.current) {
        try {
          recognitionRef.current.start();
          setIsListening(true);
        } catch {}
      }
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
        className={`${size} rounded-full object-cover ring-2 transition-all ${
          isSpeaking 
            ? 'ring-pink-500 scale-105 shadow-md shadow-pink-500/30' 
            : 'ring-purple-500/30'
        }`}
      />
      {isSpeaking && (
        <span className="absolute -top-0.5 -right-0.5 flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-pink-500"></span>
        </span>
      )}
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
                Voice AI
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground flex items-center gap-1 font-medium">
              <span className="text-emerald-500 font-bold">Online</span> • Voice-to-Voice Tutor
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Voice Mode Toggle Button */}
          <button
            onClick={toggleVoiceMode}
            className={`px-2.5 py-1 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
              isVoiceMode
                ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-md shadow-pink-500/25 ring-2 ring-pink-400/40 animate-pulse'
                : 'bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900/50 border border-purple-200/60 dark:border-purple-800/40'
            }`}
            title={isVoiceMode ? 'Exit Voice Call Mode' : 'Start Live Voice-to-Voice Call'}
          >
            <Radio className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isVoiceMode ? 'Voice Live' : 'Voice Call'}</span>
          </button>

          {/* Mute/Unmute Audio */}
          <button
            onClick={() => {
              if (isSpeaking) stopSpeaking();
              setIsAudioMuted(!isAudioMuted);
            }}
            className="p-1.5 hover:bg-slate-100 dark:hover:bg-muted/80 rounded-full text-muted-foreground hover:text-foreground transition-all"
            title={isAudioMuted ? 'Unmute DEVI voice' : 'Mute DEVI voice'}
          >
            {isAudioMuted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-purple-500" />}
          </button>

          {/* Close */}
          <button onClick={() => setIsOpen(false)} className="p-1.5 hover:bg-slate-100 dark:hover:bg-muted/80 rounded-full text-muted-foreground hover:text-foreground transition-all">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Voice Mode Active Overlay Banner */}
      {isVoiceMode && (
        <div className="px-4 py-2 bg-gradient-to-r from-purple-600/10 via-pink-600/10 to-purple-600/10 border-b border-purple-500/20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-0.5">
              <span className="w-1 h-3 bg-purple-500 rounded-full animate-[bounce_1s_infinite_100ms]" />
              <span className="w-1 h-4 bg-pink-500 rounded-full animate-[bounce_1s_infinite_200ms]" />
              <span className="w-1 h-2.5 bg-purple-500 rounded-full animate-[bounce_1s_infinite_300ms]" />
              <span className="w-1 h-4 bg-indigo-500 rounded-full animate-[bounce_1s_infinite_150ms]" />
            </div>
            <span className="text-xs font-semibold text-purple-600 dark:text-purple-300">
              {isListening ? 'Listening to you...' : isSpeaking ? 'DEVI is speaking...' : isLoading ? 'DEVI is thinking...' : 'Voice Call Active'}
            </span>
          </div>

          {isSpeaking && (
            <button
              onClick={stopSpeaking}
              className="text-[11px] font-medium px-2 py-0.5 bg-red-500/10 text-red-500 hover:bg-red-500/20 rounded-md transition-colors flex items-center gap-1"
            >
              <Square className="w-3 h-3" /> Stop Voice
            </button>
          )}
        </div>
      )}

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

                {/* Per-Message Audio Play / Stop Button for AI answers */}
                {msg.role === 'ai' && (
                  <div className="mt-2 pt-1 border-t border-border/20 flex items-center justify-between text-[11px] text-muted-foreground not-prose">
                    <button
                      onClick={() => {
                        if (isSpeaking && speakingMessageIdx === idx) {
                          stopSpeaking();
                        } else {
                          speakText(msg.content, idx);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-muted/60 dark:hover:bg-muted text-slate-700 dark:text-slate-300 transition-colors font-medium"
                    >
                      {isSpeaking && speakingMessageIdx === idx ? (
                        <>
                          <Square className="w-3 h-3 text-red-500" />
                          <span>Stop Voice</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3 h-3 text-purple-500" />
                          <span>Listen Aloud</span>
                        </>
                      )}
                    </button>
                    <span className="text-[10px] text-muted-foreground/60 flex items-center gap-1">
                      <Sparkles className="w-2.5 h-2.5 text-purple-400" /> DEVI Voice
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
                <span className="text-xs font-medium text-slate-600 dark:text-muted-foreground animate-pulse">DEVI is speaking / thinking...</span>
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
            title={isListening ? 'Stop recording' : 'Speak to DEVI (Voice-to-Text)'}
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
            placeholder={isListening ? "Listening to your voice... 🎤" : isVoiceMode ? "Voice Call Active — speak or type..." : "Ask DEVI anything (or tap Voice Call)..."}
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
