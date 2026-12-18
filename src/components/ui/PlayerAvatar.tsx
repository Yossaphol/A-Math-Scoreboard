import Image from "next/image";
import type { PlayerMood } from "@/lib/player-mood";

/** Decorative only (empty alt): always pair it with text that says the same thing. */
export function PlayerAvatar({
  mood,
  size = 48,
  className = "",
}: {
  mood: PlayerMood;
  size?: number;
  className?: string;
}) {
  return (
    <Image
      src={`/players/${mood}.svg`}
      alt=""
      width={size}
      height={size}
      className={`shrink-0 rounded-full border border-neutral-200 bg-white ${className}`}
    />
  );
}
