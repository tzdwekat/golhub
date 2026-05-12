import { useState } from 'react';
import { Zap, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { format } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';
import type { Match, AIMatchup } from '@/types';
import { fetchMatchupCard } from '@/lib/anthropic';
import { AIMatchupCard } from './AIMatchupCard';

interface Props {
  match: Match;
}

function localizeMatchTime(date: string, time: string, timezone: string): string {
  try {
    const utcStr = `${date}T${time}:00`;
    const zoned = toZonedTime(utcStr, timezone);
    return format(zoned, 'MMM d, yyyy · h:mm a zzz');
  } catch {
    return `${date} ${time}`;
  }
}

export function MatchCard({ match }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiData, setAiData] = useState<AIMatchup | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const displayTime = localizeMatchTime(match.date, match.time, match.timezone);
  const stageLabel =
    match.group ? `Group ${match.group}` :
    match.stage === 'r32' ? 'Round of 32' :
    match.stage === 'r16' ? 'Round of 16' :
    match.stage === 'qf' ? 'Quarterfinal' :
    match.stage === 'sf' ? 'Semifinal' :
    match.stage === '3rd' ? '3rd Place' :
    match.stage === 'final' ? 'FINAL' : '';

  async function handleAIToggle() {
    if (expanded) {
      setExpanded(false);
      return;
    }
    setExpanded(true);
    if (!aiData && !aiLoading) {
      setAiLoading(true);
      setAiError(null);
      try {
        const data = await fetchMatchupCard(match);
        setAiData(data);
      } catch (err) {
        setAiError(err instanceof Error ? err.message : 'Failed to load AI breakdown');
      } finally {
        setAiLoading(false);
      }
    }
  }

  async function handleRetry() {
    setAiError(null);
    setAiLoading(true);
    try {
      const data = await fetchMatchupCard(match);
      setAiData(data);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Failed to load AI breakdown');
    } finally {
      setAiLoading(false);
    }
  }

  const isLive = match.status === 'live';
  const isFinal = match.status === 'final';

  return (
    <div
      className="rounded-xl overflow-hidden shadow-md"
      style={{
        backgroundColor: 'var(--cream)',
        border: `2px solid ${isLive ? 'var(--lime)' : 'var(--terracotta)'}`,
        position: 'relative',
        opacity: isFinal ? 0.85 : 1,
      }}
    >
      {isLive && (
        <div className="absolute top-0 left-0 right-0 h-1" style={{ backgroundColor: 'var(--lime)' }} />
      )}

      <div className="p-5">
        {/* Header row */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            {stageLabel && (
              <span
                className="px-3 py-1 rounded-full"
                style={{
                  backgroundColor: match.stage === 'final' ? 'var(--terracotta)' : 'var(--gold)',
                  color: 'var(--espresso)',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}
              >
                {stageLabel}
              </span>
            )}
            {isLive && (
              <div className="flex items-center gap-1.5">
                <div
                  className="w-2 h-2 rounded-full animate-pulse"
                  style={{ backgroundColor: 'var(--lime)' }}
                />
                <span
                  style={{ color: 'var(--lime)', fontFamily: "'Space Mono', monospace", fontSize: '0.7rem', fontWeight: 700 }}
                >
                  LIVE
                </span>
              </div>
            )}
          </div>
          <div
            className="text-right"
            style={{ fontFamily: "'Space Mono', monospace", fontSize: '0.75rem', color: 'var(--espresso)', opacity: 0.65 }}
          >
            {displayTime}
          </div>
        </div>

        {/* Teams */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex-1 text-center">
            <div className="text-4xl mb-2">{match.flagA}</div>
            <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--espresso)' }}>
              {match.teamA}
            </div>
            {isFinal && match.scoreA !== undefined && (
              <div style={{ fontSize: '2rem', fontFamily: "'Space Mono', monospace", fontWeight: 700, color: 'var(--espresso)', marginTop: '0.5rem' }}>
                {match.scoreA}
              </div>
            )}
          </div>

          <div className="px-4" style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--tan)' }}>
            {isFinal && match.scoreA !== undefined && match.scoreB !== undefined ? '–' : 'VS'}
          </div>

          <div className="flex-1 text-center">
            <div className="text-4xl mb-2">{match.flagB}</div>
            <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--espresso)' }}>
              {match.teamB}
            </div>
            {isFinal && match.scoreB !== undefined && (
              <div style={{ fontSize: '2rem', fontFamily: "'Space Mono', monospace", fontWeight: 700, color: 'var(--espresso)', marginTop: '0.5rem' }}>
                {match.scoreB}
              </div>
            )}
          </div>
        </div>

        {/* Venue */}
        <div
          className="mb-4 pb-4 border-b text-center"
          style={{ borderColor: 'var(--tan)', color: 'var(--espresso)', opacity: 0.75, fontSize: '0.85rem' }}
        >
          <div className="font-medium">{match.venue}</div>
          <div className="text-sm opacity-80">{match.city}</div>
        </div>

        {/* Footer row */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className="uppercase tracking-wider"
              style={{ fontSize: '0.7rem', color: 'var(--espresso)', opacity: 0.5 }}
            >
              Watch:
            </span>
            {match.watchLinks.map((link) => (
              <a
                key={link.network}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 px-2 py-1 rounded transition-all hover:scale-105"
                style={{
                  backgroundColor: 'var(--terracotta)',
                  color: 'var(--cream)',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  textDecoration: 'none',
                }}
              >
                {link.network}
                <ExternalLink size={10} />
              </a>
            ))}
          </div>

          <button
            onClick={() => void handleAIToggle()}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg transition-all hover:scale-105"
            style={{ backgroundColor: 'var(--gold)', color: 'var(--espresso)' }}
          >
            <Zap size={14} />
            <span style={{ fontSize: '0.7rem' }}>AI Breakdown</span>
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </div>
      </div>

      {/* AI Expansion */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="border-t overflow-hidden"
            style={{ borderColor: 'var(--terracotta)' }}
          >
            <div
              style={{
                backgroundColor: 'var(--cream)',
                borderLeft: '4px solid var(--terracotta)',
              }}
            >
              <AIMatchupCard
                loading={aiLoading}
                data={aiData}
                error={aiError}
                flagA={match.flagA}
                flagB={match.flagB}
                onRetry={() => void handleRetry()}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
