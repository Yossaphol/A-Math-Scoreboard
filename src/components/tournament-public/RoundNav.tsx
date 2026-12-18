import Link from "next/link";
import { prisma } from "@/lib/prisma";

const arrowClass =
  "flex size-11 shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-white/80 text-neutral-900";

/** "‹ รอบที่ 3 ›" — steps through a tournament's public Rounds. The latest Round lives on the
 * Pairing tab itself (basePath); older ones on their own /rounds/[roundId] page. */
export async function RoundNav({
  tournamentId,
  basePath,
  roundNumber,
  totalRounds = null,
}: {
  tournamentId: string;
  basePath: string;
  roundNumber: number;
  totalRounds?: number | null;
}) {
  const rounds = await prisma.round.findMany({
    where: { tournamentId, status: { in: ["CONFIRMED", "COMPLETED"] } },
    orderBy: { roundNumber: "asc" },
    select: { id: true, roundNumber: true },
  });
  const index = rounds.findIndex((r) => r.roundNumber === roundNumber);
  const hrefAt = (i: number) =>
    rounds[i] && (i === rounds.length - 1 ? basePath : `${basePath}/rounds/${rounds[i].id}`);

  return (
    <nav aria-label="เลือกรอบ" className="flex items-center justify-between gap-3">
      <Arrow href={index > 0 ? hrefAt(index - 1) : undefined} label="รอบก่อนหน้า" path="M12.5 4.5 7 10l5.5 5.5" />
      <h2 className="text-base font-semibold text-neutral-900">
        รอบที่ {roundNumber}
        {totalRounds != null && <span className="ml-1 font-normal text-neutral-500">/ {totalRounds}</span>}
      </h2>
      <Arrow href={index >= 0 ? hrefAt(index + 1) : undefined} label="รอบถัดไป" path="M7.5 4.5 13 10l-5.5 5.5" />
    </nav>
  );
}

function Arrow({ href, label, path }: { href?: string; label: string; path: string }) {
  const icon = (
    <svg viewBox="0 0 20 20" fill="none" className="size-[18px]" aria-hidden="true">
      <path d={path} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
  if (!href) {
    return (
      <span className={`${arrowClass} opacity-35`} aria-hidden="true">
        {icon}
      </span>
    );
  }
  return (
    <Link href={href} aria-label={label} className={`${arrowClass} transition-colors hover:border-neutral-300 hover:bg-white`}>
      {icon}
    </Link>
  );
}
