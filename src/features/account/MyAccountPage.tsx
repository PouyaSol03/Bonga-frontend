import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  authSessionChangedEventName,
  getActiveAuthRole,
  getStoredAuthSession,
} from "../../shared/auth/auth-storage";
import { useProfileStore } from "./stores/useProfileStore";
import { RequestErrorState } from "../../shared/components/ErrorState";
import { isBusinessAccount } from "./my-account/accountHeaderHelpers";
import { AccountBusinessSuccessSheet } from "./my-account/components/AccountBusinessSuccessSheet";
import { StandardAccountPage } from "./my-account/components/StandardAccountPage";
import { IndependentConsultantAccountPage } from "./my-account/components/IndependentConsultantAccountPage";

export type PendingBusinessView = "agency" | "consultant" | null;

export function MyAccountPage() {
  const [authSession, setAuthSession] = useState(() => getStoredAuthSession());
  const [pendingView, setPendingView] = useState<PendingBusinessView>(null);
  const [isAgencyAcceptedSheetOpen, setIsAgencyAcceptedSheetOpen] = useState(false);
  const activeRole = getActiveAuthRole(authSession);

  useEffect(() => {
    function syncAuthSession() {
      setAuthSession(getStoredAuthSession());
    }

    window.addEventListener(authSessionChangedEventName, syncAuthSession);
    window.addEventListener("storage", syncAuthSession);

    return () => {
      window.removeEventListener(authSessionChangedEventName, syncAuthSession);
      window.removeEventListener("storage", syncAuthSession);
    };
  }, []);

  const sessionUserId = authSession?.userId;
  const sessionActiveRole = authSession?.activeRole;
  const profile = useProfileStore((state) => state.profile);
  const profileError = useProfileStore((state) => state.error);

  useEffect(() => {
    if (authSession) {
      void useProfileStore.getState().fetchProfile(true);
    }
  }, [sessionUserId, sessionActiveRole]);

  useEffect(() => {
    if (!authSession || !profile) return;

    const hasAcceptedAgency = Boolean(
      profile.pending_requests?.agency === false &&
        profile.accounts?.some(
          (acc) =>
            acc.context === "agency" ||
            acc.role_slug === "real_estate_manager" ||
            acc.type === "agency",
        ),
    );

    if (!hasAcceptedAgency) return;

    const userKey = String(profile.id ?? authSession.userId ?? "");
    if (!userKey) return;
    const seenStorageKey = `bonga-agency-accepted-sheet-seen-${userKey}`;
    if (window.localStorage.getItem(seenStorageKey) === "1") return;

    window.localStorage.setItem(seenStorageKey, "1");
    setIsAgencyAcceptedSheetOpen(true);
  }, [authSession, profile]);

  if (authSession && profileError && !profile) {
    return (
      <RequestErrorState
        className="h-full min-h-0 flex-1"
        error={profileError}
        onRetry={() => void useProfileStore.getState().fetchProfile(true)}
      />
    );
  }

  const isViewingPendingAgency =
    pendingView === "agency" && Boolean(profile?.pending_requests?.agency);
  const isViewingPendingConsultant =
    pendingView === "consultant" && Boolean(profile?.pending_requests?.consultant);
  const isViewingPending = isViewingPendingAgency || isViewingPendingConsultant;
  const effectivePendingView: PendingBusinessView = isViewingPending ? pendingView : null;
  const showBusinessPage = Boolean(authSession) && (isBusinessAccount(activeRole) || isViewingPending);

  const businessSuccessSheet = (
    <AccountBusinessSuccessSheet
      isOpen={isAgencyAcceptedSheetOpen}
      onClose={() => setIsAgencyAcceptedSheetOpen(false)}
    />
  );

  return (
    <AnimatePresence initial={false} mode="wait">
      <motion.div
        animate={{ opacity: 1, y: 0 }}
        className="h-full w-full"
        exit={{ opacity: 0, y: 20 }}
        initial={{ opacity: 0, y: 20 }}
        key={showBusinessPage ? (effectivePendingView ?? activeRole) : "standard"}
        transition={{ duration: 0.25, ease: [0.25, 1, 0.5, 1] }}
      >
        {showBusinessPage ? (
          <IndependentConsultantAccountPage
            authSession={authSession}
            businessSuccessSheet={businessSuccessSheet}
            pendingView={effectivePendingView}
            onSelectPendingView={setPendingView}
          />
        ) : (
          <StandardAccountPage
            authSession={authSession}
            businessSuccessSheet={businessSuccessSheet}
            pendingView={effectivePendingView}
            onSelectPendingView={setPendingView}
          />
        )}
      </motion.div>
    </AnimatePresence>
  );
}
