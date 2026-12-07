import { SwitchButton } from "../../../shared/components/SwitchButton";
import { Typography } from "../../../shared/ui/Typography";
import { type CrmRecord, getCrmRecordId } from "../api/crm.service";
import {
  CrmIcon,
  CrmSelect,
  SmallActionButton,
  TableCell,
  agencyStatusTextTone,
  normalizeAgencyStatus,
  readText,
} from "../CrmLayout";

function isTrustedAgency(agency: CrmRecord) {
  return (
    agency.is_trusted === true ||
    agency.is_trusted === 1 ||
    agency.is_trusted === "1" ||
    agency.is_trusted === "true"
  );
}

function readAgencyRejectReason(agency: CrmRecord) {
  if (typeof agency.reject_reason === "string" && agency.reject_reason.trim()) {
    return agency.reject_reason.trim();
  }
  if (
    agency.reject_reason &&
    typeof agency.reject_reason === "object" &&
    "title" in agency.reject_reason &&
    typeof agency.reject_reason.title === "string" &&
    agency.reject_reason.title.trim()
  ) {
    return agency.reject_reason.title.trim();
  }
  return readText(agency, ["reject_reason_title", "rejectReasonTitle", "rejectReason", "reason"], "");
}

type CrmAgencyTableRowProps = {
  agency: CrmRecord;
  isUpdatingStatus: boolean;
  isUpdatingTrusted: boolean;
  onAccept: (id: string) => void;
  onOpenCreateAd: (agency: { id: string; name: string }) => void;
  onOpenAgents: (agency: CrmRecord) => void;
  onRequestReject: (target: { id: string; name: string }) => void;
  onToggleTrusted: (id: string, isTrusted: boolean) => void;
};

export function CrmAgencyTableRow({
  agency,
  isUpdatingStatus,
  isUpdatingTrusted,
  onAccept,
  onOpenCreateAd,
  onOpenAgents,
  onRequestReject,
  onToggleTrusted,
}: CrmAgencyTableRowProps) {
  const id = getCrmRecordId(agency);
  const agencyName = readText(agency, ["name"]);
  const normalizedStatus = normalizeAgencyStatus(agency.status);
  const rejectReason = normalizedStatus === "reject" ? readAgencyRejectReason(agency) : "";
  const trustedAgency = isTrustedAgency(agency);

  return (
    <tr>
      <TableCell>
        <Typography as="span" variant="label" size="medium" weight="semibold" className="font-bold text-[#1a1a1a]">
          {agencyName}
        </Typography>
        <small className="mt-1 block text-sm text-[#9aa2af]">{id}</small>
      </TableCell>
      <TableCell>
        <Typography as="span" variant="body" size="medium" weight="regular" dir="ltr">
          {readText(agency, ["phone1", "phone2", "phone3"])}
        </Typography>
      </TableCell>
      <TableCell>
        <CrmSelect
          aria-label={`وضعیت ${agencyName}`}
          className={`h-10 min-w-[156px] rounded-lg border border-[#dce3ef] bg-white pr-3 text-sm font-bold transition outline-none focus:border-[#0048c4] focus:ring-2 focus:ring-[#0048c4]/10 disabled:cursor-not-allowed disabled:opacity-60 ${agencyStatusTextTone(agency.status)}`}
          disabled={!id || isUpdatingStatus}
          onChange={(event) => {
            const status = event.target.value;
            if (status === "reject") {
              onRequestReject({ id, name: readText(agency, ["name"], "آژانس بدون نام") });
              return;
            }
            if (status === "accept") onAccept(id);
          }}
          value={normalizedStatus === "wait" ? "" : normalizedStatus}
        >
          <option disabled hidden value="">انتخاب وضعیت</option>
          <option className="bg-white text-[#0b8b55]" style={{ backgroundColor: "#ffffff", color: "#0b8b55" }} value="accept">
            تایید
          </option>
          <option className="bg-white text-[#cc3342]" style={{ backgroundColor: "#ffffff", color: "#cc3342" }} value="reject">
            رد شده
          </option>
        </CrmSelect>
        {rejectReason ? (
          <Typography as="p" variant="body" size="small" weight="regular" className="mt-1.5 text-xs text-[#cc3342]">
            دلیل رد: {rejectReason}
          </Typography>
        ) : null}
      </TableCell>
      <TableCell>
        <SwitchButton
          ariaLabel={`مورد اعتماد ${agencyName}`}
          checked={trustedAgency}
          disabled={!id || isUpdatingTrusted || (!trustedAgency && normalizedStatus !== "accept")}
          onChange={(nextTrusted) => onToggleTrusted(id, nextTrusted)}
        />
      </TableCell>
      <TableCell>
        <Typography as="span" variant="body" size="medium" weight="regular" dir="ltr">
          {readText(agency, ["lat"])}, {readText(agency, ["lng"])}
        </Typography>
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-2">
          <SmallActionButton
            icon={<CrmIcon name="plus" size={16} />}
            label="ثبت آگهی"
            onClick={() => onOpenCreateAd({ id, name: agencyName })}
          />
          <SmallActionButton
            icon={<CrmIcon name="users" size={16} />}
            label="مشاوران"
            onClick={() => onOpenAgents(agency)}
          />
        </div>
      </TableCell>
    </tr>
  );
}
