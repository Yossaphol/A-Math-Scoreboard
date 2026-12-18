import type { MatchOutcome } from "@/generated/prisma/enums";

/** Brand characters — each one is a drawing in public/players/<mood>.svg. */
export type PlayerMood =
  | "analyse" | "arrange" | "challenge" | "confident" | "curious" | "doubt" | "draw" | "finish" | "focus"
  | "found" | "happy" | "headache" | "lead" | "lucky" | "oops" | "pick" | "place" | "pressure" | "relaxed"
  | "serious" | "think" | "tired" | "victory" | "win" | "yes";

const MOODS: Record<MatchOutcome | "PLAYING", PlayerMood[]> = {
  WIN: ["victory", "happy", "win", "yes", "lead", "lucky", "finish"],
  TIE: ["confident", "relaxed"],
  LOSS: ["tired", "pressure", "oops"],
  PLAYING: ["place", "arrange", "think", "draw", "serious", "analyse", "focus", "curious", "pick", "doubt", "found"],
};

/** Picked from the player's id, so the same player keeps the same drawing on every refresh. */
export function moodFor(playerId: string, result: MatchOutcome | null): PlayerMood {
  const options = MOODS[result ?? "PLAYING"];
  let hash = 0;
  for (const char of playerId) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return options[hash % options.length];
}
