import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { PlayerAvatar } from "@/components/ui/PlayerAvatar";
import { MATCH_STATUS_BADGE } from "@/lib/status-labels";
import { moodFor } from "@/lib/player-mood";
import { ShareResultButton } from "./ShareResultButton";
import type { MatchOutcome, MatchStatus } from "@/generated/prisma/enums";

type Player = { id: string; tournamentPlayerNo: number; globalPlayer: { name: string } };

export type MatchCardData = {
  id: string;
  isBye: boolean;
  status: MatchStatus;
  firstPlayerId: string | null;
  finalPlayer1Score: number | null;
  finalPlayer2Score: number | null;
  player1Result: MatchOutcome | null;
  player2Result: MatchOutcome | null;
  player1: Player;
  player2: Player | null;
  table: { tableNumber: number } | null;
};

/** One pairing on the public pages: table number and state on top, then a row per player. */
export function MatchCard({
  match: m,
  roundNumber,
  tournamentName,
  footer,
}: {
  match: MatchCardData;
  roundNumber: number;
  tournamentName: string;
  footer?: React.ReactNode;
}) {
  const title = m.table ? `โต๊ะ ${m.table.tableNumber}` : "ไม่มีโต๊ะ";

  if (m.isBye || !m.player2) {
    return (
      <Card padding="p-0" className="overflow-hidden">
        <CardHeader title="Bye">ไม่มีคู่แข่งรอบนี้</CardHeader>
        <PlayerRow player={m.player1} result={null} score={null} />
      </Card>
    );
  }

  const confirmed = m.status === "CONFIRMED" && m.finalPlayer1Score != null && m.finalPlayer2Score != null;
  const sides = [
    { player: m.player1, score: confirmed ? m.finalPlayer1Score : null, result: confirmed ? m.player1Result : null },
    { player: m.player2, score: confirmed ? m.finalPlayer2Score : null, result: confirmed ? m.player2Result : null },
  ];
  const status = MATCH_STATUS_BADGE[m.status];

  return (
    <Card padding="p-0" className="overflow-hidden">
      <CardHeader title={title}>
        {confirmed ? (
          <>
            จบแล้ว
            <ShareResultButton
              title={`ผลรอบที่ ${roundNumber}`}
              tournamentName={tournamentName}
              players={sides.map((s) => ({
                name: s.player.globalPlayer.name,
                score: s.score!,
                result: s.result,
                mood: moodFor(s.player.id, s.result),
              }))}
            />
          </>
        ) : m.status === "CONFLICT" ? (
          <Badge variant={status.variant}>{status.label}</Badge>
        ) : (
          status.label
        )}
      </CardHeader>
      {sides.map((s) => (
        <PlayerRow key={s.player.id} {...s} first={m.firstPlayerId === s.player.id} pending={!confirmed} />
      ))}
      {footer}
    </Card>
  );
}

function CardHeader({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-10 items-center justify-between gap-3 pl-4 pr-4 text-xs text-neutral-500">
      <h3 className="font-medium">{title}</h3>
      <div className="flex items-center gap-1">{children}</div>
    </div>
  );
}

function PlayerRow({
  player,
  score,
  result,
  first = false,
  pending = false,
}: {
  player: Player;
  score: number | null;
  result: MatchOutcome | null;
  first?: boolean;
  pending?: boolean;
}) {
  const lost = result === "LOSS";
  return (
    <div className="flex items-center gap-3 border-t border-neutral-200/70 px-4 py-2.5">
      <PlayerAvatar mood={moodFor(player.id, result)} size={40} />
      <div className="min-w-0 flex-1">
        <p
          className={`truncate text-sm ${lost ? "text-neutral-500" : "font-semibold text-neutral-900"}`}
          title={player.globalPlayer.name}
        >
          {player.globalPlayer.name}
        </p>
        <p className="flex items-center gap-1.5 text-xs tabular-nums text-neutral-500">
          #{player.tournamentPlayerNo}
          {first && (
            <span className="rounded bg-accent/10 px-1.5 text-[10px] font-semibold leading-4 text-accent">FIRST</span>
          )}
        </p>
      </div>
      {(result === "WIN" || result === "TIE") && (
        <span className="shrink-0 text-xs font-medium text-accent">{result === "WIN" ? "ชนะ" : "เสมอ"}</span>
      )}
      {(score != null || pending) && (
        <span
          className={`min-w-10 shrink-0 text-right text-xl tabular-nums ${
            lost ? "text-neutral-500" : "font-semibold text-neutral-900"
          }`}
        >
          {score ?? "–"}
        </span>
      )}
    </div>
  );
}
