import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { toast } from "sonner";
import { useAccount } from "@/game/account/AccountContext";
import { uiStrings } from "@/game/ui/strings";
import { currentLanguage } from "@/i18n/translations";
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
        const t = uiStrings(currentLanguage()).invite;
        toast.success(t.gift(r.data.tide), { description: t.invitedBy(r.data.invitedBy) });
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
