import { getApiErrorMessage } from "../../../shared/api/api";
import { Button } from "../../../shared/ui/Button";
import { getCrmRecordId } from "../api/crm.service";
import {
  AgencyAgentsModal,
  CrmSelect,
  EditorModal,
  FilterField,
  Panel,
  PanelHeader,
  PrimaryButton,
  SearchTableEmptyRow,
  TableHead,
  TableLoadingRows,
  ghostButtonClassName,
  inputClassName,
  type CrmRoutePageProps,
} from "../CrmLayout";
import { CrmAdvertiseCreateModal } from "../layout/CrmAdvertiseCreateModal";
import { CrmAgencyCreateModal } from "../layout/CrmAgencyCreateModal";
import { CrmAgencyRejectModal } from "../layout/CrmAgencyRejectModal";
import { CrmAgencyTableRow } from "./CrmAgencyTableRow";
import { type TrustedAgencyFilter, useCrmAgenciesPage } from "./useCrmAgenciesPage";

export function CrmAgenciesPage({ notify, refreshNonce }: CrmRoutePageProps) {
  const {
    agentEditor,
    agentsAgency,
    agencyAgentsQuery,
    agentSaveMutation,
    createAdAgency,
    isCreateAgencyModalOpen,
    name,
    openAgencyAgentEditor,
    query,
    rejectMutation,
    rejectReasonsQuery,
    rejectTarget,
    setAgentEditor,
    setAgentsAgency,
    setCreateAdAgency,
    setIsCreateAgencyModalOpen,
    setName,
    setRejectTarget,
    setTrustedFilter,
    statusMutation,
    trustedFilter,
    trustedMutation,
  } = useCrmAgenciesPage({ notify, refreshNonce });

  return (
    <>
      <Panel>
        <PanelHeader
          action={<PrimaryButton icon="plus" label="آژانس جدید" onClick={() => setIsCreateAgencyModalOpen(true)} />}
          subtitle="در این بخش می‌توانید آژانس‌های املاک را مدیریت، تایید یا ثبت کنید."
          title="فهرست آژانس‌ها"
        />

        <form
          className="mt-5 flex flex-wrap items-end gap-3 rounded-xl border border-[#f0f0f0] bg-[#fafafa] p-4"
          onSubmit={(event) => event.preventDefault()}
        >
          <FilterField label="نام آژانس">
            <input
              className={inputClassName}
              onChange={(event) => setName(event.target.value)}
              placeholder="جستجوی نام"
              value={name}
            />
          </FilterField>
          <FilterField label="مورد اعتماد">
            <CrmSelect
              aria-label="فیلتر آژانس‌های مورد اعتماد"
              className={inputClassName}
              onChange={(event) => setTrustedFilter(event.target.value as TrustedAgencyFilter)}
              value={trustedFilter}
            >
              <option value="">همه</option>
              <option value="true">مورد اعتماد</option>
              <option value="false">غیر مورد اعتماد</option>
            </CrmSelect>
          </FilterField>
          {name || trustedFilter ? (
            <Button
              unstyled
              className={ghostButtonClassName}
              onClick={() => {
                setName("");
                setTrustedFilter("");
              }}
              type="button"
            >
              پاک کردن فیلتر
            </Button>
          ) : null}
        </form>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[850px] border-separate border-spacing-0 text-right">
            <thead>
              <tr className="text-sm font-bold text-[#4d4d4d]">
                <TableHead>نام آژانس</TableHead>
                <TableHead>شماره تماس</TableHead>
                <TableHead>وضعیت</TableHead>
                <TableHead>مورد اعتماد</TableHead>
                <TableHead>موقعیت</TableHead>
                <TableHead>عملیات</TableHead>
              </tr>
            </thead>
            <tbody>
              {query.isLoading ? (
                <TableLoadingRows columns={6} rows={6} />
              ) : query.data?.length ? (
                query.data.map((agency) => {
                  const id = getCrmRecordId(agency);
                  return (
                    <CrmAgencyTableRow
                      key={id}
                      agency={agency}
                      isUpdatingStatus={
                        (statusMutation.isPending && statusMutation.variables?.id === id) ||
                        (rejectMutation.isPending && rejectMutation.variables?.id === id)
                      }
                      isUpdatingTrusted={
                        trustedMutation.isPending && trustedMutation.variables?.id === id
                      }
                      onAccept={async (agencyId) => {
                        try {
                          await statusMutation.mutateAsync({ id: agencyId, status: "accept" });
                        } catch (error) {
                          notify(getApiErrorMessage(error, "به‌روزرسانی وضعیت آژانس ناموفق بود."), "error");
                        }
                      }}
                      onOpenAgents={setAgentsAgency}
                      onOpenCreateAd={setCreateAdAgency}
                      onRequestReject={setRejectTarget}
                      onToggleTrusted={async (agencyId, isTrusted) => {
                        try {
                          await trustedMutation.mutateAsync({ id: agencyId, isTrusted });
                        } catch (error) {
                          notify(getApiErrorMessage(error, "به‌روزرسانی آژانس مورد اعتماد ناموفق بود."), "error");
                        }
                      }}
                    />
                  );
                })
              ) : (
                <SearchTableEmptyRow columns={6} />
              )}
            </tbody>
          </table>
        </div>
      </Panel>

      <AgencyAgentsModal
        agency={agentsAgency}
        agents={agencyAgentsQuery.data ?? []}
        isLoading={agencyAgentsQuery.isLoading}
        onClose={() => setAgentsAgency(null)}
        onEdit={openAgencyAgentEditor}
      />
      <CrmAgencyCreateModal
        isOpen={isCreateAgencyModalOpen}
        notify={notify}
        onClose={() => setIsCreateAgencyModalOpen(false)}
      />
      <EditorModal
        editor={agentEditor}
        isPending={agentSaveMutation.isPending}
        notify={notify}
        onClose={() => setAgentEditor(null)}
      />
      <CrmAdvertiseCreateModal
        isOpen={Boolean(createAdAgency)}
        onClose={() => setCreateAdAgency(null)}
        initialAgency={createAdAgency}
      />
      {rejectTarget ? (
        <CrmAgencyRejectModal
          agencyName={rejectTarget.name}
          isError={rejectReasonsQuery.isError}
          isLoading={rejectReasonsQuery.isLoading}
          isSubmitting={rejectMutation.isPending}
          pendingReasonId={rejectMutation.variables?.rejectReasonId}
          reasons={rejectReasonsQuery.data ?? []}
          onClose={() => setRejectTarget(null)}
          onRetry={() => void rejectReasonsQuery.refetch()}
          onSelectReason={async (rejectReasonId) => {
            try {
              await rejectMutation.mutateAsync({ id: rejectTarget.id, rejectReasonId });
            } catch (error) {
              notify(getApiErrorMessage(error, "به‌روزرسانی وضعیت آژانس ناموفق بود."), "error");
            }
          }}
        />
      ) : null}
    </>
  );
}
