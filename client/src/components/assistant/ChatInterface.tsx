import React, { useEffect, useRef, useState } from 'react';
import { Send, Trash2, Sparkles, Loader2 } from 'lucide-react';
import { ChatMessage as ChatMessageType } from '../../types';
import ChatMessage from './ChatMessage';
import Button from '../ui/Button';
import GlassCard from '../ui/GlassCard';

interface ChatInterfaceProps {
  messages: ChatMessageType[];
  loading: boolean;
  onSend: (text: string) => void;
  onClear: () => void;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({
  messages,
  loading,
  onSend,
  onClear,
}) => {
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    onSend(input);
    setInput('');
  };

  return (
    <GlassCard className="flex flex-col h-[580px] p-0 overflow-hidden">
      {/* Chat top bar */}
      <div className="px-5 py-3.5 border-b border-slate-200 dark:border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <span className="text-sm font-semibold">Environmental Conversation</span>
        </div>
        {messages.length > 0 && (
          <Button variant="ghost" size="sm" onClick={onClear}>
            <Trash2 className="w-3.5 h-3.5" /> Clear
          </Button>
        )}
      </div>

      {/* Message list */}
      <div role="log" aria-live="polite" aria-label="AI assistant conversation" className="flex-1 overflow-y-auto p-5 space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-emerald-400" />
            </div>
            <h3 className="text-base font-semibold">Ask AirWise AI Anything</h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Get practical, location-aware advice on outdoor safety, indoor purification, commuting, and lowering household emissions. Click a suggested question or type your own below.
            </p>
          </div>
        ) : (
          messages.map((msg) => <ChatMessage key={msg.id} message={msg} />)
        )}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 pl-11">
            <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
            Analyzing local air quality and preparing recommendations...
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={handleSubmit}
        className="p-4 border-t border-slate-200 dark:border-white/10 bg-slate-100/60 dark:bg-white/[0.02] flex items-center gap-2"
      >
        <input
          type="text"
          aria-label="Ask AirWise AI a question"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about smog safety, indoor air, commuting, or eco-actions..."
          className="flex-1 rounded-xl bg-white dark:bg-white/5 border border-slate-300 dark:border-white/10 px-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50"
        />
        <Button type="submit" aria-label="Send message" disabled={!input.trim() || loading}>
          <Send aria-hidden="true" className="w-4 h-4" />
        </Button>
      </form>
    </GlassCard>
  );
};

export default ChatInterface;
