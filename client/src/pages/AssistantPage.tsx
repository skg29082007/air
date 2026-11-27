import React from 'react';
import { BookmarkCheck } from 'lucide-react';
import { useChat } from '../hooks/useChat';
import { useAppStore } from '../stores/appStore';
import ChatInterface from '../components/assistant/ChatInterface';
import SuggestedQuestions from '../components/assistant/SuggestedQuestions';
import GlassCard from '../components/ui/GlassCard';
import Badge from '../components/ui/Badge';

export default function AssistantPage() {
  const { messages, sendMessage, loading, clearMessages } = useChat();
  const airQuality = useAppStore((s) => s.airQuality);
  const preferences = useAppStore((s) => s.preferences);
  const savedRecommendations = useAppStore((s) => s.savedRecommendations);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            AI Air Quality Assistant
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Personalized environmental guidance for {airQuality?.city || preferences.city}
          </p>
        </div>
        {airQuality && (
          <Badge variant={airQuality.aqi > 150 ? 'danger' : airQuality.aqi > 100 ? 'warning' : 'success'}>
            Context: {airQuality.aqi} AQI ({airQuality.category})
          </Badge>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ChatInterface
            messages={messages}
            loading={loading}
            onSend={sendMessage}
            onClear={clearMessages}
          />
        </div>

        <div className="space-y-6">
          <GlassCard>
            <SuggestedQuestions onSelect={sendMessage} />
          </GlassCard>

          {savedRecommendations.length > 0 && (
            <GlassCard className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <BookmarkCheck className="w-4 h-4 text-emerald-400" />
                Saved Actions ({savedRecommendations.length})
              </div>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {savedRecommendations.map((r) => (
                  <div
                    key={r.title}
                    className="p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs"
                  >
                    <div className="font-semibold text-slate-800 dark:text-slate-200">{r.title}</div>
                    <div className="text-slate-500 dark:text-slate-400 mt-0.5">{r.action}</div>
                  </div>
                ))}
              </div>
            </GlassCard>
          )}
        </div>
      </div>
    </div>
  );
}
