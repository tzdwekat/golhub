import type { AIMatchup, BracketPicks } from '@/types';

const KEYS = {
  AI_PREFIX: 'wch_ai_',
  PICKS: 'wch_picks',
  CITY: 'wch_userCity',
} as const;

export function getAICache(matchId: string): AIMatchup | null {
  try {
    const raw = localStorage.getItem(KEYS.AI_PREFIX + matchId);
    return raw ? (JSON.parse(raw) as AIMatchup) : null;
  } catch {
    return null;
  }
}

export function setAICache(matchId: string, data: AIMatchup): void {
  try {
    localStorage.setItem(KEYS.AI_PREFIX + matchId, JSON.stringify(data));
  } catch {
    // localStorage quota exceeded or unavailable — silently skip caching
  }
}

export function getPicks(): BracketPicks {
  try {
    const raw = localStorage.getItem(KEYS.PICKS);
    return raw ? (JSON.parse(raw) as BracketPicks) : {};
  } catch {
    return {};
  }
}

export function setPick(matchId: string, winner: 'A' | 'B'): void {
  const picks = getPicks();
  picks[matchId] = winner;
  try {
    localStorage.setItem(KEYS.PICKS, JSON.stringify(picks));
  } catch {
    // ignore
  }
}

export function clearPick(matchId: string): void {
  const picks = getPicks();
  delete picks[matchId];
  try {
    localStorage.setItem(KEYS.PICKS, JSON.stringify(picks));
  } catch {
    // ignore
  }
}

export function getUserCity(): string | null {
  try {
    return localStorage.getItem(KEYS.CITY);
  } catch {
    return null;
  }
}

export function setUserCity(slug: string): void {
  try {
    localStorage.setItem(KEYS.CITY, slug);
  } catch {
    // ignore
  }
}
