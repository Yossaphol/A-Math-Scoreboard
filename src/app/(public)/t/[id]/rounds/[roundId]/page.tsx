import { RoundDetail } from "@/components/tournament-public/RoundDetail";

export default async function PublicRoundDetailPage(props: PageProps<"/t/[id]/rounds/[roundId]">) {
  const { id, roundId } = await props.params;
  return <RoundDetail tournamentId={id} roundId={roundId} basePath={`/t/${id}`} />;
}
