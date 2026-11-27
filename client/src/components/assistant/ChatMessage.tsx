import React from 'react';
import { motion } from 'framer-motion';
import { User, Sparkles } from 'lucide-react';
import { ChatMessage as ChatMessageType } from '../../types';
import { formatTime } from '../../utils/format';

interface ChatMessageProps {
  message: ChatMessageType;
}

function renderFormattedText(content: string) {
  return content.split('\n').map((line, i) => {
    const parts = line.split(/(\*\*.*?\*\*)/g);
    const rendered = parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={idx}>{part.slice(2, -2)}</strong>;
      }
      return <React.Fragment key={idx}>{part}</React.Fragment>;
    });

    if (line.trim().startsWith('- ')) {
      return (
        <li key={i} className="ml-4 list-disc">
          {rendered}
        </li>
      );
    }
    return (
      <p key={i} className={line.trim() === '' ? 'h-2' : 'leading-relaxed'}>
        {rendered}
      </p>
    );
  });
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
    >
      <div
        className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
          isUser
            ? 'bg-emerald-500 text-slate-950'
            : 'bg-cyan-500/15 border border-cyan-500/30 text-cyan-400'
        }`}
      >
        {isUser ? <User className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
      </div>

      <div className={`max-w-[82%] space-y-1 ${isUser ? 'items-end text-right' : 'items-start'}`}>
        <div
          className={`rounded-2xl px-4 py-3 text-sm space-y-1.5 text-left ${
            isUser
              ? 'bg-emerald-500 text-slate-950 font-medium'
              : 'glass-card text-slate-800 dark:text-slate-200'
          }`}
        >
          {renderFormattedText(message.content)}
        </div>
        <div className="text-[10px] text-slate-500 px-1">
          {isUser ? 'You' : 'AirWise AI (AI-Generated)'} • {formatTime(message.timestamp)}
        </div>
      </div>
    </motion.div>
  );
};

export default ChatMessage;
