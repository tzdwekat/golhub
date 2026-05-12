export interface WatchLink {
  network: string;
  url: string;
}

export interface Match {
  id: string;
  group?: string;
  teamA: string;
  teamB: string;
  flagA: string;
  flagB: string;
  date: string;
  time: string;
  timezone: string;
  venue: string;
  city: string;
  stage: 'group' | 'r32' | 'r16' | 'qf' | 'sf' | '3rd' | 'final';
  watchLinks: WatchLink[];
  status: 'upcoming' | 'live' | 'final';
  scoreA?: number;
  scoreB?: number;
}

export interface AIMatchup {
  headToHead: string;
  funFacts: string[];
  playersToWatch: Array<{
    name: string;
    team: string;
    why: string;
  }>;
  storyline: string;
  boldPrediction: string;
}

export interface GroupTeam {
  name: string;
  flag: string;
  pts: number;
  w: number;
  d: number;
  l: number;
  gf: number;
  ga: number;
}

export interface GroupData {
  [group: string]: Array<{ name: string; flag: string }>;
}

export type BracketPicks = Record<string, 'A' | 'B'>;

export interface FanZone {
  id: string;
  name: string;
  address: string;
  hours: string;
  googleMapsUrl: string;
}

export interface Venue {
  id: string;
  name: string;
  neighborhood: string;
  address: string;
  vibe: string[];
  teamsSupported: string[];
  googleMapsUrl: string;
  notes?: string;
}

export interface LocalEvent {
  id: string;
  name: string;
  date: string;
  location: string;
  url?: string;
}

export interface LocalCity {
  name: string;
  state: string;
  slug: string;
  isHostCity: boolean;
  hostVenue?: string;
  hostVenueAddress?: string;
  hostMatches?: string[];
  fanZones: FanZone[];
  venues: Venue[];
  events: LocalEvent[];
}

export interface LocalGuideData {
  [slug: string]: LocalCity;
}
