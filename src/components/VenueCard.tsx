import { MapPin, ExternalLink, Beer, Home, Sun, Users } from 'lucide-react';
import type { Venue } from '@/types';

interface Props {
  venue: Venue;
}

function VibeIcon({ vibe }: { vibe: string }) {
  switch (vibe) {
    case 'Rowdy': return <Beer size={12} />;
    case 'Family': return <Home size={12} />;
    case 'Rooftop': return <Sun size={12} />;
    case 'Soccer Bar': return <Users size={12} />;
    default: return null;
  }
}

export function VenueCard({ venue }: Props) {
  return (
    <div
      className="p-5 rounded-xl shadow-md transition-all hover:shadow-lg"
      style={{ backgroundColor: 'var(--cream)', border: '2px solid var(--tan)' }}
    >
      <h3 className="mb-1" style={{ color: 'var(--espresso)', fontSize: '1.1rem', fontWeight: 700 }}>
        {venue.name}
      </h3>
      <p className="mb-4" style={{ color: 'var(--espresso)', opacity: 0.6, fontSize: '0.85rem' }}>
        {venue.neighborhood}
      </p>

      {venue.teamsSupported.length > 0 && (
        <div className="mb-4">
          <p
            className="mb-1"
            style={{ fontSize: '0.7rem', color: 'var(--espresso)', opacity: 0.55, textTransform: 'uppercase', letterSpacing: '0.05em' }}
          >
            Supported Teams:
          </p>
          <div className="flex gap-1.5 flex-wrap">
            {venue.teamsSupported.map((flag, i) => (
              <span key={i} className="text-2xl">{flag}</span>
            ))}
          </div>
        </div>
      )}

      <div className="flex gap-2 flex-wrap mb-4">
        {venue.vibe.map((v) => (
          <span
            key={v}
            className="px-2.5 py-1 rounded-full flex items-center gap-1"
            style={{ backgroundColor: 'var(--terracotta)', color: 'var(--cream)', fontSize: '0.7rem', fontWeight: 700 }}
          >
            <VibeIcon vibe={v} />
            {v}
          </span>
        ))}
      </div>

      {venue.notes && (
        <p className="mb-4 text-xs italic" style={{ color: 'var(--espresso)', opacity: 0.6 }}>
          {venue.notes}
        </p>
      )}

      <a
        href={venue.googleMapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg transition-all hover:scale-105 w-full"
        style={{ backgroundColor: 'var(--gold)', color: 'var(--espresso)', textDecoration: 'none' }}
      >
        <MapPin size={14} />
        <span style={{ fontSize: '0.75rem' }}>View on Maps</span>
        <ExternalLink size={12} />
      </a>
    </div>
  );
}
