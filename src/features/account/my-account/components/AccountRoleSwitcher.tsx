import type { AuthSession } from "../../../../shared/auth/auth-storage";
import { Chip } from "../../../../shared/ui/Chip";
import type { MyAgencyProfile, UserProfile } from "../../api/account.service";
import type { PendingBusinessView } from "../../MyAccountPage";
import { buildRoleSwitcherChips } from "../buildRoleSwitcherChips";

interface AccountRoleSwitcherProps {
  authSession: AuthSession | null;
  profile?: UserProfile;
  agencyProfile?: MyAgencyProfile;
  pendingView?: PendingBusinessView;
  onSelectPendingView?: (view: PendingBusinessView) => void;
}

export function AccountRoleSwitcher({
  authSession,
  profile,
  agencyProfile,
  pendingView = null,
  onSelectPendingView,
}: AccountRoleSwitcherProps) {
  if (!authSession) return null;

  const chips = buildRoleSwitcherChips({
    authSession,
    profile,
    agencyProfile,
    pendingView,
    onSelectPendingView,
  });

  if (chips.length <= 1) {
    return null;
  }

  const getChipClass = (isActive: boolean) =>
    `h-11 justify-center rounded-[14px] text-sm transition-all duration-150 select-none ${
      chips.length > 1 ? "flex-1" : "min-w-[120px] px-6"
    } ${
      isActive
        ? "border-[1.8px] border-primary bg-primary/8 text-primary font-bold shadow-xs hover:border-primary hover:bg-primary/12"
        : "border border-outline bg-surface text-on-surface-variant font-medium hover:border-on-surface-variant hover:bg-surface"
    }`;

  return (
    <div className="flex w-full items-center gap-2.5 [direction:rtl]" aria-label="انتخاب نقش کاربری">
      {chips.map((chip) => (
        <Chip
          key={chip.key}
          type="button"
          selected={chip.isActive}
          onClick={chip.onSelect}
          className={getChipClass(chip.isActive)}
        >
          {chip.label}
        </Chip>
      ))}
    </div>
  );
}
