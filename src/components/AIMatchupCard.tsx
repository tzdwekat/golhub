import { Zap } from 'lucide-react';
import type { AIMatchup } from '@/types';

interface Props {
  loading: boolean;
  data: AIMatchup | null;
  error: string | null;
  flagA: string;
  flagB: string;
  onRetry: () => void;
}

function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={`rounded animate-pulse ${className ?? ''}`}
      style={{ backgroundColor: 'var(--tan)', opacity: 0.5 }}
    />
  );
}

export function AIMatchupCard({ loading, data, error, flagA, flagB, onRetry }: Props) {
  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-5 w-32" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-4 w-3/5" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-4 w-3/5" />
        </div>
        <Skeleton className="h-16" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-center">
        <p style={{ color: 'var(--terracotta)', fontSize: '0.875rem', marginBottom: '1rem' }}>
          {error}
        </p>
        <button
          onClick={onRetry}
          className="px-4 py-2 rounded-lg transition-all hover:scale-105"
          style={{ backgroundColor: 'var(--gold)', color: 'var(--espresso)' }}
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="p-6 space-y-6">
      {/* Head to Head */}
      <div>
        <h3
          className="mb-3 flex items-center gap-2"
          style={{ color: 'var(--espresso)', fontSize: '1.125rem' }}
        >
          <Zap size={18} style={{ color: 'var(--gold)' }} />
          Head to Head
        </h3>
        <p style={{ fontSize: '0.9rem', color: 'var(--espresso)', opacity: 0.85, lineHeight: 1.6 }}>
          {data.headToHead}
        </p>
      </div>

      {/* Storyline */}
      <div>
        <h3 className="mb-3" style={{ color: 'var(--espresso)', fontSize: '1.125rem' }}>
          Storyline
        </h3>
        <p
          style={{
            fontStyle: 'italic',
            fontFamily: "'Alfa Slab One', serif",
            fontSize: '0.95rem',
            lineHeight: 1.6,
            color: 'var(--espresso)',
            opacity: 0.9,
            textTransform: 'none',
          }}
        >
          {data.storyline}
        </p>
      </div>

      {/* Players to Watch */}
      <div>
        <h3 className="mb-3" style={{ color: 'var(--espresso)', fontSize: '1.125rem' }}>
          Players to Watch
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.playersToWatch.slice(0, 2).map((player, i) => (
            <div
              key={i}
              className="p-4 rounded-lg"
              style={{ backgroundColor: 'white', border: '1px solid var(--tan)' }}
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="text-2xl">{i === 0 ? flagA : flagB}</div>
                <div>
                  <div style={{ fontWeight: 700, color: 'var(--espresso)', fontSize: '1rem' }}>
                    {player.name}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--espresso)', opacity: 0.6 }}>
                    {player.team}
                  </div>
                </div>
              </div>
              <p style={{ fontSize: '0.875rem', color: 'var(--espresso)', opacity: 0.8 }}>
                {player.why}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Fun Facts */}
      <div>
        <h3 className="mb-3" style={{ color: 'var(--espresso)', fontSize: '1.125rem' }}>
          Fun Facts
        </h3>
        <ul className="space-y-2">
          {data.funFacts.map((fact, i) => (
            <li
              key={i}
              className="flex items-start gap-3"
              style={{ fontSize: '0.875rem', color: 'var(--espresso)', opacity: 0.8 }}
            >
              <span style={{ color: 'var(--gold)', fontSize: '1.25rem', lineHeight: 1 }}>⚽</span>
              <span>{fact}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Bold Prediction */}
      <div
        className="p-4 rounded-lg text-center"
        style={{ backgroundColor: 'var(--gold)', color: 'var(--espresso)' }}
      >
        <div
          className="mb-2"
          style={{
            fontSize: '0.75rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
          }}
        >
          ⚡ Bold Prediction
        </div>
        <p
          style={{
            fontStyle: 'italic',
            fontFamily: "'Alfa Slab One', serif",
            fontSize: '1.1rem',
            lineHeight: 1.4,
            textTransform: 'none',
          }}
        >
          {data.boldPrediction}
        </p>
      </div>
    </div>
  );
}
