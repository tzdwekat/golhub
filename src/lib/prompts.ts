export function buildMatchupPrompt(
  teamA: string,
  teamB: string,
  date: string,
  venue: string
): string {
  return `You are a fun, knowledgeable soccer analyst covering the 2026 FIFA World Cup.
Generate a matchup breakdown for: ${teamA} vs ${teamB} on ${date} in ${venue}.

Return JSON with this structure:
{
  "headToHead": "string — historical record summary, 2-3 sentences",
  "funFacts": ["fact1", "fact2", "fact3"],
  "playersToWatch": [
    { "name": "string", "team": "string", "why": "string" },
    { "name": "string", "team": "string", "why": "string" }
  ],
  "storyline": "string — the narrative angle of this matchup, 2-3 sentences",
  "boldPrediction": "string — one confident, fun prediction"
}

Return only valid JSON, no markdown, no preamble.`;
}
