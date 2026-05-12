import { useState } from 'react';
import groupsRaw from '@/data/groups.json';
import matchesRaw from '@/data/matches.json';
import type { Match, GroupTeam } from '@/types';
import { GroupTable } from '@/components/GroupTable';

const groupsData = groupsRaw as Record<string, Array<{ name: string; flag: string }>>;
const allMatches = matchesRaw as Match[];

type MatchResult = 'A' | 'D' | 'B' | null;

function buildInitialStandings(): Record<string, GroupTeam[]> {
  const standings: Record<string, GroupTeam[]> = {};
  for (const [group, teams] of Object.entries(groupsData)) {
    standings[group] = teams.map((t) => ({
      name: t.name,
      flag: t.flag,
      pts: 0,
      w: 0,
      d: 0,
      l: 0,
      gf: 0,
      ga: 0,
    }));
  }
  return standings;
}

function applyResult(
  standings: Record<string, GroupTeam[]>,
  match: Match,
  result: MatchResult
): Record<string, GroupTeam[]> {
  if (!result || !match.group) return standings;

  const group = standings[match.group];
  if (!group) return standings;

  const newGroup = group.map((t) => {
    if (t.name === match.teamA) {
      if (result === 'A') return { ...t, pts: t.pts + 3, w: t.w + 1, gf: t.gf + 1 };
      if (result === 'D') return { ...t, pts: t.pts + 1, d: t.d + 1, gf: t.gf + 1, ga: t.ga + 1 };
      return { ...t, l: t.l + 1, ga: t.ga + 1 };
    }
    if (t.name === match.teamB) {
      if (result === 'B') return { ...t, pts: t.pts + 3, w: t.w + 1, gf: t.gf + 1 };
      if (result === 'D') return { ...t, pts: t.pts + 1, d: t.d + 1, gf: t.gf + 1, ga: t.ga + 1 };
      return { ...t, l: t.l + 1, ga: t.ga + 1 };
    }
    return t;
  });

  return { ...standings, [match.group!]: newGroup };
}

function computeStandings(
  results: Record<string, MatchResult>
): Record<string, GroupTeam[]> {
  let standings = buildInitialStandings();
  const groupMatches = allMatches.filter((m) => m.stage === 'group');
  for (const match of groupMatches) {
    const result = results[match.id] ?? null;
    standings = applyResult(standings, match, result);
  }
  return standings;
}

export function SimulatorPage() {
  const [results, setResults] = useState<Record<string, MatchResult>>({});

  const standings = computeStandings(results);
  const groupMatches = allMatches.filter((m) => m.stage === 'group');

  function setResult(matchId: string, result: MatchResult) {
    setResults((prev) => ({ ...prev, [matchId]: result }));
  }

  function resetAll() {
    setResults({});
  }

  function simulateAll() {
    const newResults: Record<string, MatchResult> = {};
    const options: MatchResult[] = ['A', 'D', 'B'];
    for (const match of groupMatches) {
      if (!results[match.id]) {
        newResults[match.id] = options[Math.floor(Math.random() * 3)];
      }
    }
    setResults((prev) => ({ ...prev, ...newResults }));
  }

  const groupKeys = Object.keys(groupsData).sort();

  return (
    <div className="min-h-screen py-10" style={{ backgroundColor: 'var(--cream)' }}>
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1
            className="mb-3"
            style={{ color: 'var(--espresso)', fontSize: 'clamp(2rem, 6vw, 3.5rem)', fontFamily: "'Alfa Slab One', serif" }}
          >
            Group Simulator
          </h1>
          <p style={{ color: 'var(--espresso)', opacity: 0.65, fontSize: '1rem', maxWidth: '600px', margin: '0 auto' }}>
            Set match results to simulate the group stage. Top 2 from each group advance automatically.
          </p>
        </div>

        {/* Group tables */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
          {groupKeys.map((g) => (
            <div key={g}>
              <GroupTable group={g} teams={standings[g] ?? []} />

              {/* Match toggles for this group */}
              <div className="mt-3 space-y-2">
                {groupMatches
                  .filter((m) => m.group === g)
                  .map((m) => {
                    const res = results[m.id] ?? null;
                    return (
                      <div
                        key={m.id}
                        className="p-3 rounded-lg"
                        style={{ backgroundColor: 'white', border: '1px solid var(--tan)' }}
                      >
                        <div
                          className="text-center mb-2"
                          style={{ fontSize: '0.75rem', color: 'var(--espresso)', opacity: 0.7, fontFamily: "'Space Mono', monospace" }}
                        >
                          {m.flagA} {m.teamA} vs {m.teamB} {m.flagB}
                        </div>
                        <div className="flex gap-1 justify-center">
                          {(['A', 'D', 'B'] as const).map((opt) => {
                            const labels: Record<string, string> = {
                              A: `${m.teamA} Win`,
                              D: 'Draw',
                              B: `${m.teamB} Win`,
                            };
                            return (
                              <button
                                key={opt}
                                onClick={() => setResult(m.id, res === opt ? null : opt)}
                                className="flex-1 px-2 py-1.5 rounded text-center transition-all"
                                style={{
                                  backgroundColor: res === opt ? 'var(--gold)' : 'transparent',
                                  color: 'var(--espresso)',
                                  border: `1.5px solid ${res === opt ? 'var(--gold)' : 'var(--tan)'}`,
                                  fontSize: '0.65rem',
                                  fontWeight: res === opt ? 700 : 500,
                                }}
                              >
                                {labels[opt]}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          ))}
        </div>

        {/* CTA buttons */}
        <div className="text-center space-y-3">
          <button
            onClick={simulateAll}
            className="px-8 py-3.5 rounded-lg transition-all hover:scale-105 shadow-lg"
            style={{ backgroundColor: 'var(--gold)', color: 'var(--espresso)', fontSize: '0.9rem' }}
          >
            Simulate Remaining Matches
          </button>
          <div>
            <button
              onClick={resetAll}
              className="px-6 py-2.5 rounded-lg transition-all hover:scale-105"
              style={{ backgroundColor: 'transparent', color: 'var(--espresso)', border: '2px solid var(--tan)', fontSize: '0.8rem' }}
            >
              Reset All Results
            </button>
          </div>
        </div>

        {/* Legend */}
        <div
          className="mt-8 p-5 rounded-xl"
          style={{ backgroundColor: 'var(--forest-green)', border: '2px solid var(--gold)' }}
        >
          <div className="flex items-start gap-3">
            <span style={{ fontSize: '1.5rem', lineHeight: 1 }}>⚽</span>
            <div>
              <h3 className="mb-1" style={{ color: 'var(--gold)', fontSize: '0.9rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Gold highlight = qualified
              </h3>
              <p style={{ color: 'var(--off-white)', fontSize: '0.85rem', opacity: 0.9 }}>
                Standings sorted by points → goal difference → goals scored. Top 2 from each group qualify for the Round of 32.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
