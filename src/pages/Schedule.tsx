import { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import matchesRaw from '@/data/matches.json';
import type { Match } from '@/types';
import { MatchCard } from '@/components/MatchCard';

const matches = matchesRaw as Match[];

const STAGES = [
  { value: 'all', label: 'All' },
  { value: 'group', label: 'Group Stage' },
  { value: 'r32', label: 'Round of 32' },
  { value: 'r16', label: 'Round of 16' },
  { value: 'qf', label: 'Quarterfinals' },
  { value: 'sf', label: 'Semifinals' },
  { value: 'final', label: 'Final' },
];

const GROUPS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];

export function Schedule() {
  const [selectedStage, setSelectedStage] = useState('all');
  const [selectedGroup, setSelectedGroup] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = useMemo(() => {
    return matches.filter((m) => {
      if (selectedStage !== 'all' && m.stage !== selectedStage) return false;
      if (selectedGroup !== 'all' && m.group !== selectedGroup) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        if (!m.teamA.toLowerCase().includes(q) && !m.teamB.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [selectedStage, selectedGroup, searchQuery]);

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section
        className="relative py-16 md:py-24 overflow-hidden"
        style={{ backgroundColor: 'var(--forest-green)' }}
      >
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='50' r='30' fill='none' stroke='%23F5A623' stroke-width='0.5'/%3E%3Cpath d='M 30 20 L 50 50 L 70 20 M 30 80 L 50 50 L 70 80' stroke='%23F5A623' stroke-width='0.5' fill='none'/%3E%3C/svg%3E")`,
            backgroundSize: '200px',
          }}
        />
        <div className="container mx-auto px-4 relative z-10 text-center">
          <h1
            style={{
              color: 'var(--gold)',
              fontSize: 'clamp(2.5rem, 8vw, 4.5rem)',
              fontFamily: "'Alfa Slab One', serif",
              marginBottom: '0.5rem',
            }}
          >
            104 Matches. 48 Nations.
          </h1>
          <h2
            style={{
              color: 'var(--off-white)',
              fontSize: 'clamp(2rem, 6vw, 3.5rem)',
              fontFamily: "'Alfa Slab One', serif",
            }}
          >
            One Trophy.
          </h2>
          <p
            className="mt-4"
            style={{
              color: 'var(--off-white)',
              opacity: 0.7,
              fontSize: '1rem',
              fontFamily: "'Space Mono', monospace",
            }}
          >
            June 11 – July 19, 2026 · USA, Canada, Mexico
          </p>
        </div>
      </section>

      {/* Filter bar */}
      <div
        className="sticky top-[73px] z-40 py-3 border-b"
        style={{ backgroundColor: 'var(--cream)', borderColor: 'var(--tan)' }}
      >
        <div className="container mx-auto px-4 space-y-2">
          {/* Stage filters */}
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
            {STAGES.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => setSelectedStage(value)}
                className="px-3 py-1.5 rounded-full whitespace-nowrap transition-all"
                style={{
                  backgroundColor: selectedStage === value ? 'var(--gold)' : 'transparent',
                  color: 'var(--espresso)',
                  border: `2px solid ${selectedStage === value ? 'var(--gold)' : 'var(--tan)'}`,
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  letterSpacing: '0.05em',
                }}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Group + Search row */}
          <div className="flex flex-col md:flex-row gap-2 items-start md:items-center">
            {selectedStage === 'all' || selectedStage === 'group' ? (
              <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                <button
                  onClick={() => setSelectedGroup('all')}
                  className="px-3 py-1 rounded-full whitespace-nowrap transition-all"
                  style={{
                    backgroundColor: selectedGroup === 'all' ? 'var(--terracotta)' : 'transparent',
                    color: selectedGroup === 'all' ? 'var(--cream)' : 'var(--espresso)',
                    border: `2px solid ${selectedGroup === 'all' ? 'var(--terracotta)' : 'var(--tan)'}`,
                    fontSize: '0.7rem',
                    fontWeight: 700,
                  }}
                >
                  All Groups
                </button>
                {GROUPS.map((g) => (
                  <button
                    key={g}
                    onClick={() => setSelectedGroup(g)}
                    className="px-2.5 py-1 rounded-full whitespace-nowrap transition-all"
                    style={{
                      backgroundColor: selectedGroup === g ? 'var(--terracotta)' : 'transparent',
                      color: selectedGroup === g ? 'var(--cream)' : 'var(--espresso)',
                      border: `2px solid ${selectedGroup === g ? 'var(--terracotta)' : 'var(--tan)'}`,
                      fontSize: '0.7rem',
                      fontWeight: 700,
                    }}
                  >
                    {g}
                  </button>
                ))}
              </div>
            ) : null}

            <div className="relative ml-auto w-full md:w-56">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2"
                size={16}
                style={{ color: 'var(--espresso)', opacity: 0.4 }}
              />
              <input
                type="text"
                placeholder="Search teams..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-lg border-2 outline-none transition-colors"
                style={{
                  backgroundColor: 'white',
                  borderColor: 'var(--tan)',
                  color: 'var(--espresso)',
                  fontSize: '0.875rem',
                }}
                onFocus={(e) => (e.target.style.borderColor = 'var(--gold)')}
                onBlur={(e) => (e.target.style.borderColor = 'var(--tan)')}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Match grid */}
      <section className="py-10" style={{ backgroundColor: 'var(--cream)' }}>
        <div className="container mx-auto px-4">
          {filtered.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {filtered.map((match) => (
                <MatchCard key={match.id} match={match} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <p style={{ color: 'var(--espresso)', opacity: 0.5, fontSize: '1.1rem' }}>
                No matches found. Try a different filter.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
