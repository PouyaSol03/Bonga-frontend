import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  type CrmConsultantPayload,
  type CrmRecord,
  getCrmRecordId,
  listCrmAgencies,
  listCrmAgencyAgents,
  listCrmAgencyRejectReasons,
  rejectCrmAgency,
  setCrmAgencyTrusted,
  updateCrmAgencyStatus,
  updateCrmConsultant,
} from "../api/crm.service";
import {
  consultantAgencyId,
  consultantApiIdentifier,
  readText,
  useQueryErrorToast,
  type CrmRoutePageProps,
  type EditorState,
} from "../CrmLayout";

export type TrustedAgencyFilter = "" | "true" | "false";

export function useCrmAgenciesPage({ notify, refreshNonce }: CrmRoutePageProps) {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [trustedFilter, setTrustedFilter] = useState<TrustedAgencyFilter>("");
  const filterName = name.trim();
  const trusted = trustedFilter === "" ? undefined : trustedFilter === "true";

  const [agentsAgency, setAgentsAgency] = useState<CrmRecord | null>(null);
  const [agentEditor, setAgentEditor] = useState<EditorState | null>(null);
  const [isCreateAgencyModalOpen, setIsCreateAgencyModalOpen] = useState(false);
  const [createAdAgency, setCreateAdAgency] = useState<{ id: string; name: string } | null>(null);
  const [rejectTarget, setRejectTarget] = useState<{ id: string; name: string } | null>(null);

  const query = useQuery({
    queryFn: () => listCrmAgencies({ name: filterName, trusted }),
    queryKey: ["crm", "agencies", filterName, trustedFilter, refreshNonce],
  });
  const agencyAgentsQuery = useQuery({
    enabled: Boolean(agentsAgency),
    queryFn: () => listCrmAgencyAgents(getCrmRecordId(agentsAgency ?? {})),
    queryKey: ["crm", "agencies", getCrmRecordId(agentsAgency ?? {}), "agents"],
  });
  const agencyOptionsQuery = useQuery({
    queryFn: () => listCrmAgencies(),
    queryKey: ["crm", "agencies", "editor-options", refreshNonce],
  });
  const rejectReasonsQuery = useQuery({
    enabled: Boolean(rejectTarget),
    queryFn: listCrmAgencyRejectReasons,
    queryKey: ["crm", "agencies", "reject-reasons"],
  });

  useQueryErrorToast(
    [query.error, agencyAgentsQuery.error, agencyOptionsQuery.error, rejectReasonsQuery.error],
    notify,
  );

  const invalidateAgencies = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["crm", "agencies"] }),
      queryClient.invalidateQueries({ queryKey: ["crm", "overview", "agencies"] }),
    ]);
  };

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: "accept" | "reject" }) =>
      updateCrmAgencyStatus(id, status),
    onSuccess: async () => {
      await invalidateAgencies();
      notify("وضعیت آژانس به‌روزرسانی شد.");
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, rejectReasonId }: { id: string; rejectReasonId: number }) =>
      rejectCrmAgency(id, rejectReasonId),
    onSuccess: async () => {
      setRejectTarget(null);
      await invalidateAgencies();
      notify("وضعیت آژانس به‌روزرسانی شد.");
    },
  });

  const trustedMutation = useMutation({
    mutationFn: ({ id, isTrusted }: { id: string; isTrusted: boolean }) =>
      setCrmAgencyTrusted(id, isTrusted),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["crm", "agencies"] }),
        queryClient.invalidateQueries({ queryKey: ["agencies"] }),
      ]);
      notify("فهرست آژانس‌های مورد اعتماد به‌روزرسانی شد.");
    },
  });

  const agentSaveMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<CrmConsultantPayload> }) =>
      updateCrmConsultant(id, payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["crm", "agencies"] }),
        queryClient.invalidateQueries({ queryKey: ["crm", "consultants"] }),
        queryClient.invalidateQueries({ queryKey: ["crm", "users"] }),
      ]);
      notify("اطلاعات مشاور ذخیره شد.");
    },
  });

  const openAgencyAgentEditor = (agent: CrmRecord) => {
    const id = getCrmRecordId(agent);
    if (!id) return;
    const currentAgencyId = consultantAgencyId(agent) || getCrmRecordId(agentsAgency ?? {});
    const agencyOptions = agencyOptionsQuery.data ?? [];

    setAgentsAgency(null);
    setAgentEditor({
      fields: [
        { label: "نام", name: "name", value: agent.name },
        { label: "نام خانوادگی", name: "family", value: agent.family },
        { label: "شماره موبایل", name: "mobile", value: agent.mobile ?? agent.phone },
        { label: "ایمیل", name: "email", type: "email", value: agent.email },
        {
          label: "آژانس محل فعالیت",
          name: "agency_id",
          options: [
            { label: "مشاور مستقل", value: "" },
            ...agencyOptions.map((agency) => ({
              label: readText(agency, ["name", "title"], "آژانس بدون نام"),
              value: getCrmRecordId(agency),
            })),
          ],
          type: "select",
          value: currentAgencyId,
        },
      ],
      onSubmit: async (values) => {
        const selectedAgencyId = values.agency_id?.trim() ?? "";
        await agentSaveMutation.mutateAsync({
          id,
          payload: {
            agency_id: selectedAgencyId ? consultantApiIdentifier(selectedAgencyId) : null,
            family: values.family?.trim() ?? "",
            mobile: values.mobile?.trim() ?? "",
            name: values.name?.trim() ?? "",
            type: selectedAgencyId ? "dependent" : "independent",
          },
        });
      },
      title: "ویرایش مشاور",
    });
  };

  return {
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
  };
}
