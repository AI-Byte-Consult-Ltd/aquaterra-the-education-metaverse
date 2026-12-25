import { Plus, Vote } from "lucide-react";
import { Link } from "react-router-dom";
import { useAccount } from "@/game/account/AccountContext";
import { fetchProposals, type Proposal } from "@/game/state/api";
import { ErrorLine, Loading, ProposalCard, Shell, useLoad, useStateT } from "@/game/state/ui";
import { useLadderT } from "@/game/state/ladder";

/** Every vote on a law, tax, budget or district that is open now, in one list. Elections live on their own page. */
const VotesPage = () => {
  const { t } = useStateT();
  const tl = useLadderT();
  const { session } = useAccount();
  const list = useLoad(() => fetchProposals(session, "open"), [session]);
  const votes = (list.data?.proposals ?? []).filter((p) => p.kind !== "election" && p.status === "voting");
  const update = (p: Proposal) => list.setData((d) => (d ? { proposals: d.proposals.map((x) => (x.id === p.id ? p : x)) } : d));
  return (
    <Shell title={tl.votesTitle} icon={Vote} back={{ to: "/state", label: t.backToState }} accent="text-emerald-300">
      <p className="mb-4 max-w-2xl text-sm text-muted-foreground">{tl.votesLine}</p>
      <div className="mb-4">
        <Link to="/state/new" className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-3 text-sm font-semibold text-primary-foreground"><Plus className="h-4 w-4" />{t.newProposal}</Link>
      </div>
      {list.error && <ErrorLine error={list.error} retry={list.reload} />}
      {!list.data && !list.error && <Loading />}
      {list.data && votes.length === 0 && <p className="text-sm text-muted-foreground">{t.noOpen}</p>}
      <div className="space-y-3">{votes.map((p) => <ProposalCard key={p.id} p={p} onChange={update} />)}</div>
    </Shell>
  );
};

export default VotesPage;
