import { useState } from 'react';
import { sendChatMessage } from '../services/api';
import { useAppStore } from '../stores/appStore';
import { ChatMessage } from '../types';

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [usedFallback, setUsedFallback] = useState<boolean>(false);
  const preferences = useAppStore((s) => s.preferences);
  const airQuality = useAppStore((s) => s.airQuality);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    const res = await sendChatMessage(trimmed, { preferences, airQuality });

    const assistantMsg: ChatMessage = {
      id: `ai-${Date.now()}`,
      role: 'assistant',
      content:
        res.success && res.data
          ? res.data.reply
          : `I couldn't reach the AirWise AI backend (${res.error || 'connection error'}). Please check that the server is running and try again.`,
      timestamp: new Date().toISOString(),
    };

    if (res.success && res.data) {
      setUsedFallback(res.data.usedFallback);
    }

    setMessages((prev) => [...prev, assistantMsg]);
    setLoading(false);
  };

  const clearMessages = () => setMessages([]);

  return { messages, sendMessage, loading, usedFallback, clearMessages };
}
