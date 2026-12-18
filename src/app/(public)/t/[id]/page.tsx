import { CurrentPairing } from "@/components/tournament-public/CurrentPairing";

export default async function CurrentPairingPage(props: PageProps<"/t/[id]">) {
  const { id } = await props.params;
  return <CurrentPairing tournamentId={id} basePath={`/t/${id}`} />;
}
