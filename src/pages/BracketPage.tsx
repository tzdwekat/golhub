import { useState, useCallback } from 'react';
import { Share2, RotateCcw } from 'lucide-react';
import confetti from 'canvas-confetti';
import type { BracketPicks } from '@/types';
import { getPicks, setPick, clearPick } from '@/lib/storage';
import { BracketMatchCard } from '@/components/BracketMatchCard';

interface BTeam {
  name: string;
  flag: string;
}

interface BracketSlot {
  id: string;
  teamA?: BTeam;
  teamB?: BTeam;
  round: 'r32' | 'r16' | 'qf' | 'sf' | 'final';
  label: string;
  feedsInto?: string;
  side?: 'A' | 'B';
}

const ROUNDS = [
  { id: 'r32', label: 'Round of 32', count: 16 },
  { id: 'r16', label: 'Round of 16', count: 8 },
  { id: 'qf', label: 'Quarterfinals', count: 4 },
  { id: 'sf', label: 'Semifinals', count: 2 },
  { id: 'final', label: 'Final', count: 1 },
] as const;

// Seed R32 with placeholder names — will be replaced by group results
const R32_SEEDS: Array<[string, string, string, string]> = [
  ['🇲🇽', 'Mexico', '🇺🇿', 'Uzbekistan?'],
  ['🇺🇸', 'USA', '🇧🇦', 'Bosnia?'],
  ['🇧🇷', 'Brazil', '🇳🇴', 'Norway?'],
  ['🇩🇪', 'Germany', '🇸🇳', 'Senegal?'],
  ['🏴󠁧󠁢󠁥󠁮󠁧󠁿', 'England', '🇪🇸', 'Spain?'],
  ['🇫🇷', 'France', '🇨🇴', 'Colombia?'],
  ['🇦🇷', 'Argentina', '🇨🇭', 'Switzerland?'],
  ['🇵🇹', 'Portugal', '🇯🇵', 'Japan?'],
  ['🇳🇱', 'Netherlands', '🇨🇮', 'Ivory Coast?'],
  ['🇧🇪', 'Belgium', '🇺🇾', 'Uruguay?'],
  ['🇭🇷', 'Croatia', '🇮🇷', 'Iran?'],
  ['🇰🇷', 'S. Korea', '🇸🇪', 'Sweden?'],
  ['🇨🇦', 'Canada', '🇹🇷', 'Türkiye?'],
  ['🇲🇦', 'Morocco', '🇦🇹', 'Austria?'],
  ['🇯🇴', 'Jordan?', '🇪🇨', 'Ecuador?'],
  ['🇦🇺', 'Australia?', '🇬🇭', 'Ghana?'],
];

function initBracket(): BracketSlot[] {
  const slots: BracketSlot[] = [];
  R32_SEEDS.forEach(([flagA, nameA, flagB, nameB], i) => {
    slots.push({
      id: `r32-${i + 1}`,
      teamA: { flag: flagA, name: nameA },
      teamB: { flag: flagB, name: nameB },
      round: 'r32',
      label: `Match ${i + 1}`,
      feedsInto: `r16-${Math.ceil((i + 1) / 2)}`,
      side: i % 2 === 0 ? 'A' : 'B',
    });
  });
  for (let i = 1; i <= 8; i++) {
    slots.push({ id: `r16-${i}`, round: 'r16', label: `R16 Match ${i}`, feedsInto: `qf-${Math.ceil(i / 2)}`, side: i % 2 === 1 ? 'A' : 'B' });
  }
  for (let i = 1; i <= 4; i++) {
    slots.push({ id: `qf-${i}`, round: 'qf', label: `QF ${i}`, feedsInto: `sf-${Math.ceil(i / 2)}`, side: i % 2 === 1 ? 'A' : 'B' });
  }
  slots.push({ id: 'sf-1', round: 'sf', label: 'Semifinal 1', feedsInto: 'final-1', side: 'A' });
  slots.push({ id: 'sf-2', round: 'sf', label: 'Semifinal 2', feedsInto: 'final-1', side: 'B' });
  slots.push({ id: 'final-1', round: 'final', label: 'FINAL' });
  return slots;
}

export function BracketPage() {
  const [picks, setPicks] = useState<BracketPicks>(getPicks);
  const [slots, setSlots] = useState<BracketSlot[]>(initBracket);

  const handlePick = useCallback(
    (matchId: string, side: 'A' | 'B') => {
      const slot = slots.find((s) => s.id === matchId);
      if (!slot) return;

      const winner = side === 'A' ? slot.teamA : slot.teamB;
      if (!winner) return;

      const newPicks = { ...picks, [matchId]: side };
      setPick(matchId, side);
      setPicks(newPicks);

      // Propagate winner to next round
      if (slot.feedsInto && slot.side) {
        const nextSlot = slots.find((s) => s.id === slot.feedsInto);
        if (nextSlot) {
          setSlots((prev) =>
            prev.map((s) => {
              if (s.id !== slot.feedsInto) return s;
              if (slot.side === 'A') return { ...s, teamA: winner };
              return { ...s, teamB: winner };
            })
          );
        }
      }
    },
    [slots, picks]
  );

  function handleReset() {
    ROUNDS.forEach(({ id }) => {
      for (let i = 1; i <= 16; i++) {
        clearPick(`${id}-${i}`);
      }
    });
    setPicks({});
    setSlots(initBracket());
  }

  function handleShare() {
    confetti({ particleCount: 120, spread: 80, origin: { y: 0.5 } });
    const summary = `My 2026 World Cup Bracket — via Gol Hub\n\ngolhub.app/bracket`;
    navigator.clipboard.writeText(summary).catch(() => {});
  }

  return (
    <div className="min-h-screen py-10" style={{ backgroundColor: 'var(--cream)' }}>
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1
            className="mb-4"
            style={{ color: 'var(--espresso)', fontSize: 'clamp(2rem, 6vw, 3.5rem)', fontFamily: "'Alfa Slab One', serif" }}
          >
            Pick'em Bracket
          </h1>
          <div
            className="inline-block px-6 py-3 rounded-lg mb-5"
            style={{ backgroundColor: 'var(--forest-green)', color: 'var(--off-white)' }}
          >
            <span style={{ fontFamily: "'Space Mono', monospace", fontSize: '1rem', fontWeight: 700 }}>
              Click a team to pick the winner
            </span>
          </div>
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={handleShare}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg transition-all hover:scale-105"
              style={{ backgroundColor: 'var(--gold)', color: 'var(--espresso)' }}
            >
              <Share2 size={16} />
              <span>Share Bracket</span>
            </button>
            <button
              onClick={handleReset}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg transition-all hover:scale-105"
              style={{ backgroundColor: 'transparent', color: 'var(--espresso)', border: '2px solid var(--tan)' }}
            >
              <RotateCcw size={16} />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Bracket */}
        <div className="overflow-x-auto pb-8">
          <div className="inline-flex gap-6 min-w-max items-start">
            {ROUNDS.map(({ id, label }) => {
              const roundSlots = slots.filter((s) => s.round === id);
              return (
                <div key={id} className="flex flex-col gap-3">
                  {/* Round header */}
                  <div
                    className="px-4 py-2 rounded-lg text-center"
                    style={{
                      backgroundColor: id === 'final' ? 'var(--gold)' : 'var(--forest-green)',
                      color: id === 'final' ? 'var(--espresso)' : 'var(--gold)',
                    }}
                  >
                    <span style={{ fontFamily: "'Alfa Slab One', serif", fontSize: '0.85rem' }}>
                      {label}
                    </span>
                  </div>

                  {/* Matches in this round */}
                  <div
                    className="flex flex-col justify-around"
                    style={{ gap: id === 'r32' ? '0.75rem' : id === 'r16' ? '1.5rem' : id === 'qf' ? '3.5rem' : '7rem' }}
                  >
                    {roundSlots.map((slot) => (
                      <BracketMatchCard
                        key={slot.id}
                        matchId={slot.id}
                        teamA={slot.teamA}
                        teamB={slot.teamB}
                        winner={picks[slot.id]}
                        onPick={handlePick}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Info banner */}
        <div
          className="mt-8 p-5 rounded-xl"
          style={{ backgroundColor: 'var(--forest-green)', border: '2px solid var(--gold)' }}
        >
          <p style={{ color: 'var(--off-white)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
            ⚽ Bracket updates automatically as you pick — winners advance to the next round.
          </p>
          <p style={{ color: 'var(--gold)', fontSize: '0.8rem', opacity: 0.8 }}>
            Note: Pre-filled seeds are estimates based on group-stage projections. Real teams lock in after June 27.
          </p>
        </div>
      </div>
    </div>
  );
}
