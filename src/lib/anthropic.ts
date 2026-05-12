import type { Match, AIMatchup } from '@/types';
import { buildMatchupPrompt } from './prompts';
import { getAICache, setAICache } from './storage';

export async function fetchMatchupCard(match: Match): Promise<AIMatchup> {
  const cached = getAICache(match.id);
  if (cached) return cached;

  const prompt = buildMatchupPrompt(match.teamA, match.teamB, match.date, `${match.venue}, ${match.city}`);

  const response = await fetch('/api/matchup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      teamA: match.teamA,
      teamB: match.teamB,
      date: match.date,
      venue: `${match.venue}, ${match.city}`,
      prompt,
    }),
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  const data = (await response.json()) as AIMatchup;
  setAICache(match.id, data);
  return data;
}
