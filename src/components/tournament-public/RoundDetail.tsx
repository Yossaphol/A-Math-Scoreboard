import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { cappedDiff } from "@/lib/match/diff";
import { BYE_SCORE } from "@/lib/match/bye";
import { Card } from "@/components/ui/Card";
import { MatchCard } from "./MatchCard";
import { RoundNav } from "./RoundNav";

/** Shared body of the /t/[id]/rounds/[roundId] and /practice/[id]/rounds/[roundId] pages. */
export async function RoundDetail({
  tournamentId,
  roundId,
  basePath,
}: {
  tournamentId: string;
  roundId: string;
  basePath: string;
}) {
  const round = await prisma.round.findUnique({
    where: { id: roundId },
    include: {
      tournament: { select: { name: true, setNumberOfGames: true, numberOfGames: true } },
      matches: {
        include: {
          player1: { include: { globalPlayer: true } },
          player2: { include: { globalPlayer: true } },
          table: { select: { tableNumber: true } },
        },
        orderBy: { table: { tableNumber: "asc" } },
      },
      absences: { include: { tournamentPlayer: { include: { globalPlayer: true } } } },
    },
  });
  if (!round || round.tournamentId !== tournamentId || !["CONFIRMED", "COMPLETED"].includes(round.status)) {
    notFound();
  }

  return (
    <div>
      <RoundNav
        tournamentId={tournamentId}
        basePath={basePath}
        roundNumber={round.roundNumber}
        totalRounds={round.tournament.setNumberOfGames ? round.tournament.numberOfGames : null}
      />
      {round.maximumScoreEnabled && round.maximumScore != null && (
        <p className="mt-2 text-center text-xs text-neutral-500">Max Diff Cap ±{round.maximumScore}</p>
      )}

      <ul className="mt-5 grid items-start gap-3 sm:grid-cols-2">
        {round.matches.map((m) => (
          <li key={m.id} className="min-w-0">
            <MatchCard
              match={m}
              roundNumber={round.roundNumber}
              tournamentName={round.tournament.name}
              footer={
                m.status === "CONFIRMED" && m.finalPlayer1Score != null && m.finalPlayer2Score != null ? (
                  <DiffNote
                    scoreA={m.finalPlayer1Score}
                    scoreB={m.finalPlayer2Score}
                    cap={round.maximumScoreEnabled ? round.maximumScore : null}
                  />
                ) : null
              }
            />
          </li>
        ))}
      </ul>

      {round.absences.length > 0 && (
        <Card padding="p-4" className="mt-3">
          <p className="text-xs font-medium text-neutral-500">ไม่มาแข่ง — แพ้ 0-{BYE_SCORE} (-{BYE_SCORE})</p>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {round.absences
              .map((a) => a.tournamentPlayer)
              .sort((a, b) => a.tournamentPlayerNo - b.tournamentPlayerNo)
              .map((p) => (
                <li key={p.id}>
                  {p.globalPlayer.name}
                  <span className="ml-1.5 text-xs text-neutral-400">(#{p.tournamentPlayerNo})</span>
                </li>
              ))}
          </ul>
        </Card>
      )}
    </div>
  );
}

/** The counted difference, seen from the first player listed — and why it isn't the raw one if capped. */
function DiffNote({ scoreA, scoreB, cap }: { scoreA: number; scoreB: number; cap: number | null }) {
  const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`);
  const raw = scoreA - scoreB;
  const diff = cappedDiff(scoreA, scoreB, cap != null, cap);
  return (
    <p className="border-t border-neutral-200/70 px-4 py-2.5 text-xs text-neutral-500">
      ผลต่าง <span className="font-medium text-neutral-900">{signed(diff)}</span>
      {diff !== raw && ` (คะแนนจริงต่างกัน ${signed(raw)} แต่ถูกจำกัดไว้ที่ ±${cap})`}
    </p>
  );
}
