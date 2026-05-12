import { useState, useEffect, useMemo } from 'react';
import { MapPin, ExternalLink, X, Search, Calendar, Ticket, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import localGuideRaw from '@/data/localGuide.json';
import matchesRaw from '@/data/matches.json';
import type { LocalGuideData, LocalCity, Match } from '@/types';
import { VenueCard } from '@/components/VenueCard';
import { getUserCity, setUserCity } from '@/lib/storage';
import { resolveUserCity } from '@/lib/location';

const localGuide = localGuideRaw as LocalGuideData;
const allMatches = matchesRaw as Match[];

const CITY_LIST = Object.values(localGuide).sort((a, b) => {
  if (a.isHostCity && !b.isHostCity) return -1;
  if (!a.isHostCity && b.isHostCity) return 1;
  return a.name.localeCompare(b.name);
});

const VIBES = ['All', 'Rowdy', 'Family', 'Rooftop', 'Soccer Bar'];

export function LocalGuidePage() {
  const [citySlug, setCitySlug] = useState<string | null>(getUserCity());
  const [selectorOpen, setSelectorOpen] = useState(false);
  const [citySearch, setCitySearch] = useState('');
  const [selectedVibe, setSelectedVibe] = useState('All');

  // Non-blocking geolocation on mount
  useEffect(() => {
    if (!getUserCity()) {
      resolveUserCity().then((slug) => {
        if (slug && localGuide[slug]) setCitySlug(slug);
      });
    }
  }, []);

  const city: LocalCity | null = citySlug ? (localGuide[citySlug] ?? null) : null;

  const filteredCities = useMemo(
    () =>
      CITY_LIST.filter(
        (c) =>
          c.name.toLowerCase().includes(citySearch.toLowerCase()) ||
          c.state.toLowerCase().includes(citySearch.toLowerCase())
      ),
    [citySearch]
  );

  const filteredVenues = useMemo(
    () =>
      city?.venues.filter(
        (v) => selectedVibe === 'All' || v.vibe.includes(selectedVibe)
      ) ?? [],
    [city, selectedVibe]
  );

  const hostMatches = useMemo(
    () =>
      city?.hostMatches
        ?.map((id) => allMatches.find((m) => m.id === id))
        .filter(Boolean) as Match[] | undefined,
    [city]
  );

  function selectCity(slug: string) {
    setCitySlug(slug);
    setUserCity(slug);
    setSelectorOpen(false);
    setCitySearch('');
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--cream)' }}>
      {/* Location bar */}
      <div
        className="sticky top-[73px] z-40 py-3 border-b"
        style={{ backgroundColor: 'var(--cream)', borderColor: 'var(--tan)' }}
      >
        <div className="container mx-auto px-4 flex items-center justify-center gap-3">
          <button
            onClick={() => setSelectorOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-full transition-all hover:scale-105"
            style={{ backgroundColor: 'var(--forest-green)', color: 'var(--off-white)', border: '2px solid var(--gold)' }}
          >
            <MapPin size={14} style={{ color: 'var(--gold)' }} />
            <span style={{ fontSize: '0.875rem', fontWeight: 700 }}>
              {city ? `${city.name}, ${city.state}` : 'Select Your City'}
            </span>
            <ChevronDown size={14} />
          </button>
          <button
            onClick={() => setSelectorOpen(true)}
            style={{ color: 'var(--terracotta)', fontSize: '0.75rem', fontWeight: 700, textDecoration: 'underline' }}
          >
            Change
          </button>
        </div>
      </div>

      {/* City selector modal */}
      <AnimatePresence>
        {selectorOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-50"
              onClick={() => setSelectorOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-md rounded-xl shadow-2xl overflow-hidden"
              style={{ backgroundColor: 'var(--cream)', border: '3px solid var(--terracotta)' }}
            >
              <div
                className="p-4 flex items-center justify-between border-b"
                style={{ backgroundColor: 'var(--forest-green)', borderColor: 'var(--tan)' }}
              >
                <h3 style={{ color: 'var(--gold)', fontFamily: "'Alfa Slab One', serif", fontSize: '1.2rem' }}>
                  Select Your City
                </h3>
                <button onClick={() => setSelectorOpen(false)} className="p-1">
                  <X size={22} style={{ color: 'var(--gold)' }} />
                </button>
              </div>
              <div className="p-4">
                <div className="relative mb-4">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2" size={16} style={{ color: 'var(--espresso)', opacity: 0.5 }} />
                  <input
                    type="text"
                    placeholder="Search cities..."
                    value={citySearch}
                    onChange={(e) => setCitySearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 rounded-lg border-2 outline-none transition-colors"
                    style={{ backgroundColor: 'white', borderColor: 'var(--tan)', color: 'var(--espresso)', fontSize: '0.875rem' }}
                    onFocus={(e) => (e.target.style.borderColor = 'var(--gold)')}
                    onBlur={(e) => (e.target.style.borderColor = 'var(--tan)')}
                    autoFocus
                  />
                </div>
                <div className="max-h-80 overflow-y-auto space-y-2">
                  {filteredCities.map((c) => (
                    <button
                      key={c.slug}
                      onClick={() => selectCity(c.slug)}
                      className="w-full p-3 rounded-lg text-left transition-all"
                      style={{
                        backgroundColor: citySlug === c.slug ? 'var(--gold)' : 'white',
                        border: `2px solid ${citySlug === c.slug ? 'var(--gold)' : 'var(--tan)'}`,
                        color: 'var(--espresso)',
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{c.name}, {c.state}</div>
                          {c.isHostCity && (
                            <div style={{ fontSize: '0.7rem', color: 'var(--terracotta)', fontWeight: 700, marginTop: '2px' }}>
                              ⚽ World Cup Host City
                            </div>
                          )}
                        </div>
                        <MapPin size={18} style={{ color: 'var(--terracotta)', opacity: 0.5 }} />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {!city ? (
        <div className="container mx-auto px-4 py-32 text-center">
          <MapPin size={48} style={{ color: 'var(--gold)', margin: '0 auto 1rem' }} />
          <h2 style={{ color: 'var(--espresso)', fontFamily: "'Alfa Slab One', serif", fontSize: '2rem' }}>
            Where Are You Watching From?
          </h2>
          <p style={{ color: 'var(--espresso)', opacity: 0.6, marginTop: '0.5rem', marginBottom: '1.5rem' }}>
            Select your city to see watch parties, fan zones, and local events.
          </p>
          <button
            onClick={() => setSelectorOpen(true)}
            className="px-6 py-3 rounded-lg transition-all hover:scale-105"
            style={{ backgroundColor: 'var(--gold)', color: 'var(--espresso)' }}
          >
            Choose City
          </button>
        </div>
      ) : (
        <>
          {/* Page hero */}
          <section className="py-14 border-b" style={{ backgroundColor: 'var(--forest-green)', borderColor: 'var(--tan)' }}>
            <div className="container mx-auto px-4 text-center">
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                className="inline-block mb-3"
              >
                <MapPin size={36} style={{ color: 'var(--gold)' }} />
              </motion.div>
              <h1
                style={{
                  color: 'var(--gold)',
                  fontSize: 'clamp(2rem, 6vw, 3.5rem)',
                  fontFamily: "'Alfa Slab One', serif",
                }}
              >
                {city.isHostCity ? 'Your Local Scene' : `Watch It in ${city.name}`}
              </h1>
              {city.isHostCity && (
                <p className="mt-2" style={{ color: 'var(--off-white)', opacity: 0.8, fontSize: '1rem' }}>
                  {city.name} is a 2026 FIFA World Cup host city!
                </p>
              )}
            </div>
          </section>

          {/* Host City Spotlight */}
          {city.isHostCity && (
            <section className="py-12 border-b" style={{ backgroundColor: 'var(--gold)', borderColor: 'var(--terracotta)' }}>
              <div className="container mx-auto px-4">
                <div
                  className="max-w-4xl mx-auto p-7 rounded-xl shadow-lg"
                  style={{ backgroundColor: 'var(--cream)', border: '3px solid var(--terracotta)' }}
                >
                  <div className="flex items-start gap-4 mb-5">
                    <div className="p-3 rounded-lg flex-shrink-0" style={{ backgroundColor: 'var(--gold)' }}>
                      <Ticket size={28} style={{ color: 'var(--espresso)' }} />
                    </div>
                    <div>
                      <span
                        className="inline-block px-3 py-1 rounded-full mb-2"
                        style={{ backgroundColor: 'var(--terracotta)', color: 'var(--cream)', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}
                      >
                        Host City Spotlight
                      </span>
                      <h2 style={{ color: 'var(--espresso)', fontFamily: "'Alfa Slab One', serif", fontSize: '1.75rem' }}>
                        {city.hostVenue}
                      </h2>
                      {city.hostVenueAddress && (
                        <p style={{ color: 'var(--espresso)', opacity: 0.65, fontSize: '0.9rem', marginTop: '0.25rem' }}>
                          {city.hostVenueAddress}
                        </p>
                      )}
                    </div>
                  </div>

                  {hostMatches && hostMatches.length > 0 && (
                    <div className="space-y-3 mb-5">
                      {hostMatches.map((m) => (
                        <div
                          key={m.id}
                          className="p-4 rounded-lg flex items-center justify-between"
                          style={{ backgroundColor: 'white', border: '2px solid var(--tan)' }}
                        >
                          <div>
                            <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--espresso)', marginBottom: '0.2rem' }}>
                              {m.flagA} {m.teamA} vs {m.teamB} {m.flagB}
                            </div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--espresso)', opacity: 0.6, fontFamily: "'Space Mono', monospace" }}>
                              {m.date} · {m.time} local
                            </div>
                          </div>
                          {m.group && (
                            <span
                              className="px-2 py-1 rounded-full"
                              style={{ backgroundColor: 'var(--gold)', color: 'var(--espresso)', fontSize: '0.7rem', fontWeight: 700 }}
                            >
                              Group {m.group}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  <a
                    href="https://www.fifa.com/en/tournaments/mens/worldcup/canadamexicousa2026/tickets"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 px-6 py-3 rounded-lg transition-all hover:scale-105 w-full"
                    style={{ backgroundColor: 'var(--terracotta)', color: 'var(--cream)', textDecoration: 'none' }}
                  >
                    <Ticket size={16} />
                    <span>Get Tickets & Info</span>
                    <ExternalLink size={14} />
                  </a>
                </div>
              </div>
            </section>
          )}

          {/* Fan Zones */}
          {city.isHostCity && city.fanZones.length > 0 && (
            <section className="py-12 border-b" style={{ borderColor: 'var(--tan)' }}>
              <div className="container mx-auto px-4">
                <div className="mb-5">
                  <span
                    className="inline-block px-4 py-2 rounded-lg mb-3"
                    style={{ backgroundColor: 'var(--terracotta)', color: 'var(--cream)' }}
                  >
                    <h2 style={{ fontFamily: "'Alfa Slab One', serif", fontSize: '1.1rem' }}>
                      Official Fan Zones
                    </h2>
                  </span>
                </div>
                <div className="overflow-x-auto pb-4">
                  <div className="flex gap-4 min-w-max">
                    {city.fanZones.map((zone) => (
                      <div
                        key={zone.id}
                        className="p-5 rounded-xl shadow-md min-w-[280px]"
                        style={{ backgroundColor: 'var(--cream)', border: '2px solid var(--tan)' }}
                      >
                        <h3 className="mb-3" style={{ color: 'var(--espresso)', fontSize: '1rem', fontWeight: 700 }}>
                          {zone.name}
                        </h3>
                        <div className="mb-2 flex items-start gap-2" style={{ color: 'var(--espresso)', opacity: 0.7, fontSize: '0.85rem' }}>
                          <MapPin size={14} style={{ flexShrink: 0, marginTop: '2px' }} />
                          <span>{zone.address}</span>
                        </div>
                        <div className="mb-4 flex items-center gap-2" style={{ color: 'var(--espresso)', opacity: 0.7, fontSize: '0.85rem' }}>
                          <Calendar size={14} />
                          <span>{zone.hours}</span>
                        </div>
                        <a
                          href={zone.googleMapsUrl}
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
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Watch Parties */}
          <section className="py-12 border-b" style={{ borderColor: 'var(--tan)' }}>
            <div className="container mx-auto px-4">
              <h2
                className="mb-4"
                style={{ color: 'var(--espresso)', fontSize: 'clamp(1.75rem, 5vw, 2.25rem)', fontFamily: "'Alfa Slab One', serif" }}
              >
                Watch Parties & Venues
              </h2>
              <div className="flex gap-2 flex-wrap mb-6">
                {VIBES.map((vibe) => (
                  <button
                    key={vibe}
                    onClick={() => setSelectedVibe(vibe)}
                    className="px-3 py-2 rounded-full whitespace-nowrap transition-all"
                    style={{
                      backgroundColor: selectedVibe === vibe ? 'var(--gold)' : 'white',
                      color: 'var(--espresso)',
                      border: `2px solid ${selectedVibe === vibe ? 'var(--gold)' : 'var(--tan)'}`,
                      fontSize: '0.75rem',
                      fontWeight: 700,
                    }}
                  >
                    {vibe}
                  </button>
                ))}
              </div>
              {filteredVenues.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredVenues.map((v) => <VenueCard key={v.id} venue={v} />)}
                </div>
              ) : (
                <p style={{ color: 'var(--espresso)', opacity: 0.5 }}>
                  No venues found for this filter. Try "All".
                </p>
              )}
            </div>
          </section>

          {/* Events */}
          {city.events.length > 0 && (
            <section className="py-12">
              <div className="container mx-auto px-4">
                <h2
                  className="mb-6"
                  style={{ color: 'var(--espresso)', fontSize: 'clamp(1.75rem, 5vw, 2.25rem)', fontFamily: "'Alfa Slab One', serif" }}
                >
                  Local Events
                </h2>
                <div className="max-w-3xl space-y-4">
                  {city.events.map((event) => (
                    <div
                      key={event.id}
                      className="flex items-start gap-5 p-5 rounded-xl shadow-md"
                      style={{ backgroundColor: 'var(--cream)', border: '2px solid var(--tan)', borderLeft: '6px solid var(--gold)' }}
                    >
                      <div
                        className="px-3 py-2 rounded-lg text-center shrink-0"
                        style={{ backgroundColor: 'var(--gold)', color: 'var(--espresso)', minWidth: '64px' }}
                      >
                        <div style={{ fontFamily: "'Space Mono', monospace", fontSize: '1rem', fontWeight: 700 }}>
                          {event.date}
                        </div>
                      </div>
                      <div className="flex-1">
                        <h3 className="mb-1" style={{ color: 'var(--espresso)', fontSize: '1rem', fontWeight: 700 }}>
                          {event.name}
                        </h3>
                        <div className="flex items-center gap-2" style={{ color: 'var(--espresso)', opacity: 0.6, fontSize: '0.85rem' }}>
                          <MapPin size={14} />
                          <span>{event.location}</span>
                        </div>
                      </div>
                      {event.url && (
                        <a href={event.url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--terracotta)' }}>
                          <ExternalLink size={16} />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Non-host callout */}
          {!city.isHostCity && (
            <section className="py-12">
              <div className="container mx-auto px-4">
                <div
                  className="max-w-2xl mx-auto p-6 rounded-xl text-center"
                  style={{ backgroundColor: 'var(--terracotta)', color: 'var(--cream)' }}
                >
                  <p style={{ fontSize: '1rem', lineHeight: 1.6 }}>
                    Heading to a host city? Change your location to see fan zones, host venue info, and local match events.
                  </p>
                  <button
                    onClick={() => setSelectorOpen(true)}
                    className="mt-4 px-6 py-3 rounded-lg transition-all hover:scale-105"
                    style={{ backgroundColor: 'var(--gold)', color: 'var(--espresso)' }}
                  >
                    Change Location
                  </button>
                </div>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
