import { prisma } from "@/lib/prisma";
import { EmptyState } from "@/components/ui/EmptyState";
import { inputClass } from "@/components/ui/styles";
import { MatchCard } from "./MatchCard";
import { RoundNav } from "./RoundNav";

/** Shared body of the /t/[id] and /practice/[id] "current pairing" tab. */
export async function CurrentPairing({ tournamentId, basePath }: { tournamentId: string; basePath: string }) {
  // Only ever show a Confirmed/Completed round publicly — a Preview is not real yet (spec §9/§10).
  const [tournament, currentRound] = await Promise.all([
    prisma.tournament.findUnique({
      where: { id: tournamentId },
      select: { name: true, setNumberOfGames: true, numberOfGames: true },
    }),
    prisma.round.findFirst({
      where: { tournamentId, status: { in: ["CONFIRMED", "COMPLETED"] } },
      orderBy: { roundNumber: "desc" },
      include: {
        matches: {
          include: {
            player1: { include: { globalPlayer: true } },
            player2: { include: { globalPlayer: true } },
            table: { select: { tableNumber: true } },
          },
          orderBy: { table: { tableNumber: "asc" } },
        },
      },
    }),
  ]);

  const search = (
    <form className="mb-6">
      <input
        type="search"
        placeholder="ค้นหาผู้เล่นด้วยชื่อ, Nickname หรือ Player ID..."
        className={inputClass}
      />
    </form>
  );

  if (!currentRound) {
    return (
      <div>
        {search}
        <EmptyState title="ยังไม่มี Round ใน Tournament นี้" />
      </div>
    );
  }

  const isLive = currentRound.status === "CONFIRMED";
  const playable = currentRound.matches.filter((m) => !m.isBye);
  const scored = playable.filter((m) => m.status === "CONFIRMED").length;
  const byes = currentRound.matches.length - playable.length;

  return (
    <div>
      {search}

      {/* Always say which Round is on screen — otherwise a finished Round reads as the live one. */}
      <RoundNav
        tournamentId={tournamentId}
        basePath={basePath}
        roundNumber={currentRound.roundNumber}
        totalRounds={tournament?.setNumberOfGames ? tournament.numberOfGames : null}
      />

      <p className="mt-2 flex items-center justify-center gap-1.5 text-center text-xs text-neutral-500">
        {isLive && <span className="size-1.5 shrink-0 animate-pulse rounded-full bg-accent" aria-hidden="true" />}
        <span>
          {isLive
            ? `กำลังแข่ง · ยืนยันผลแล้ว ${scored}/${playable.length} คู่`
            : "รอบนี้จบแล้ว รอ Admin/Staff จับคู่รอบถัดไป"}
          {byes > 0 && ` · Bye ${byes}`}
        </span>
      </p>
      {isLive && playable.length > 0 && (
        <div className="mx-auto mt-2 h-1 max-w-60 overflow-hidden rounded-full bg-foreground/5">
          <div
            className="h-full rounded-full bg-accent transition-[width]"
            style={{ width: `${(scored / playable.length) * 100}%` }}
          />
        </div>
      )}

      {currentRound.matches.length === 0 ? (
        <div className="mt-5">
          <EmptyState title={`รอบที่ ${currentRound.roundNumber} ยังไม่มีการจับคู่`} description="รอ Admin/Staff Generate Pairing" />
        </div>
      ) : (
        <ul className="mt-5 grid items-start gap-3 sm:grid-cols-2">
          {currentRound.matches.map((m) => (
            <li key={m.id} className="min-w-0">
              <MatchCard match={m} roundNumber={currentRound.roundNumber} tournamentName={tournament?.name ?? ""} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
