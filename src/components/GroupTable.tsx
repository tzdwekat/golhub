import type { GroupTeam } from '@/types';

interface Props {
  group: string;
  teams: GroupTeam[];
}

export function GroupTable({ group, teams }: Props) {
  const sorted = [...teams].sort((a, b) => {
    if (b.pts !== a.pts) return b.pts - a.pts;
    const gdB = b.gf - b.ga;
    const gdA = a.gf - a.ga;
    if (gdB !== gdA) return gdB - gdA;
    return b.gf - a.gf;
  });

  return (
    <div
      className="rounded-xl overflow-hidden shadow-md"
      style={{ backgroundColor: 'var(--cream)', border: '2px solid var(--tan)' }}
    >
      <div
        className="px-4 py-3 text-center"
        style={{ backgroundColor: 'var(--forest-green)', borderBottom: '2px solid var(--gold)' }}
      >
        <h3 style={{ color: 'var(--gold)', fontFamily: "'Alfa Slab One', serif", fontSize: '1.1rem' }}>
          Group {group}
        </h3>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr
              style={{
                backgroundColor: 'var(--tan)',
                color: 'var(--espresso)',
                fontSize: '0.7rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}
            >
              <th className="px-3 py-2 text-left">Team</th>
              <th className="px-2 py-2 text-center">Pts</th>
              <th className="px-2 py-2 text-center">W</th>
              <th className="px-2 py-2 text-center">D</th>
              <th className="px-2 py-2 text-center">L</th>
              <th className="px-2 py-2 text-center">GF</th>
              <th className="px-2 py-2 text-center">GA</th>
              <th className="px-2 py-2 text-center">GD</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((team, idx) => {
              const isQualified = idx < 2;
              const gd = team.gf - team.ga;
              return (
                <tr
                  key={team.name}
                  style={{
                    backgroundColor: isQualified ? 'rgba(245, 166, 35, 0.08)' : 'white',
                    borderLeft: isQualified ? '4px solid var(--gold)' : '4px solid transparent',
                    borderBottom: '1px solid var(--tan)',
                  }}
                >
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{team.flag}</span>
                      <span
                        style={{
                          fontSize: '0.85rem',
                          fontWeight: isQualified ? 700 : 500,
                          color: 'var(--espresso)',
                        }}
                      >
                        {team.name}
                      </span>
                    </div>
                  </td>
                  <td
                    className="px-2 py-2.5 text-center"
                    style={{ fontFamily: "'Space Mono', monospace", fontWeight: 700, color: 'var(--espresso)', fontSize: '0.85rem' }}
                  >
                    {team.pts}
                  </td>
                  {[team.w, team.d, team.l, team.gf, team.ga].map((val, i) => (
                    <td
                      key={i}
                      className="px-2 py-2.5 text-center"
                      style={{ fontFamily: "'Space Mono', monospace", color: 'var(--espresso)', fontSize: '0.8rem' }}
                    >
                      {val}
                    </td>
                  ))}
                  <td
                    className="px-2 py-2.5 text-center"
                    style={{
                      fontFamily: "'Space Mono', monospace",
                      fontWeight: 700,
                      color: gd >= 0 ? 'var(--lime)' : 'var(--terracotta)',
                      fontSize: '0.8rem',
                    }}
                  >
                    {gd >= 0 ? '+' : ''}{gd}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
