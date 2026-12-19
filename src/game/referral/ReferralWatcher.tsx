import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { toast } from "sonner";
import { useAccount } from "@/game/account/AccountContext";
import { claimRef, forgetRef, rememberRef, storedRef } from "./api";

/** Remembers an invite link and, once the newcomer has signed in, tells the server who invited them. */
const ReferralWatcher = () => {
  const { search } = useLocation();
  const { session, status } = useAccount();
  useEffect(() => rememberRef(search), [search]);
  useEffect(() => {
    if (status !== "signed-in" || !session) return;
    const ref = storedRef();
    if (!ref) return;
    void claimRef(session, ref).then((r) => {
      if (r.ok) {
        toast.success(`Welcome gift: +${r.data.tide.toLocaleString("en")} Tide`, { description: `Invited by ${r.data.invitedBy}` });
        forgetRef();
        return;
      }
      const e = (r as { error: string }).error;
      if (e !== "network" && e !== "session" && e !== "treasury_empty") forgetRef();
    });
  }, [status, session]);
  return null;
};

export default ReferralWatcher;
