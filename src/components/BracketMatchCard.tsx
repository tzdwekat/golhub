interface BracketTeam {
  name: string;
  flag: string;
}

interface Props {
  matchId: string;
  teamA?: BracketTeam;
  teamB?: BracketTeam;
  winner?: 'A' | 'B';
  onPick: (matchId: string, side: 'A' | 'B') => void;
  isEditable?: boolean;
}

function TeamSlot({
  team,
  isWinner,
  onClick,
  isEditable,
}: {
  team?: BracketTeam;
  isWinner: boolean;
  onClick: () => void;
  isEditable: boolean;
}) {
  if (!team) {
    return (
      <div
        className="flex items-center gap-2 p-2 rounded mb-1"
        style={{ backgroundColor: '#f0f0f0', color: 'var(--tan)', fontSize: '0.75rem' }}
      >
        TBD
      </div>
    );
  }

  return (
    <button
      onClick={onClick}
      disabled={!isEditable}
      className={`w-full flex items-center gap-2 p-2 rounded mb-1 text-left transition-all ${
        isEditable ? 'hover:scale-[1.02] cursor-pointer' : 'cursor-default'
      } ${isWinner ? 'ring-2' : ''}`}
      style={{
        backgroundColor: isWinner ? 'var(--gold)' : 'white',
        border: isWinner ? '2px solid var(--gold)' : '1px solid var(--tan)',
        outline: 'none',
      }}
    >
      <span className="text-lg">{team.flag}</span>
      <span
        style={{
          fontSize: '0.8rem',
          fontWeight: isWinner ? 700 : 500,
          color: 'var(--espresso)',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {team.name}
      </span>
    </button>
  );
}

export function BracketMatchCard({ matchId, teamA, teamB, winner, onPick, isEditable = true }: Props) {
  return (
    <div
      className="rounded-lg p-2 min-w-[170px] shadow-sm"
      style={{ backgroundColor: 'var(--cream)', border: '2px solid var(--tan)' }}
    >
      <TeamSlot
        team={teamA}
        isWinner={winner === 'A'}
        onClick={() => teamA && onPick(matchId, 'A')}
        isEditable={isEditable && !!teamA}
      />
      <TeamSlot
        team={teamB}
        isWinner={winner === 'B'}
        onClick={() => teamB && onPick(matchId, 'B')}
        isEditable={isEditable && !!teamB}
      />
    </div>
  );
}
