"use client";

import { CalendarDays, ClipboardList, Plus, Wrench } from "lucide-react";
import { useEffect, useState } from "react";
import { ExpenseCalendar } from "@/components/ExpenseCalendar";
import { ExpenseHistory } from "@/components/ExpenseHistory";
import { RequestDetails } from "@/components/RequestDetails";
import { RequestForm } from "@/components/RequestForm";
import { RequestList } from "@/components/RequestList";
import { TreatmentPanel } from "@/components/TreatmentPanel";
import {
  loadFacilitiesData,
  readAttachment,
  saveAttachments,
  saveExpenses,
  saveRequests,
} from "@/lib/browser-storage";
import type {
  Expense,
  FacilityRequest,
  PaymentStatus,
  RequestDraft,
  RequestStatus,
} from "@/lib/facilities";

type Tab = "requests" | "new" | "calendar" | "treatment";

function nextId(prefix: string, ids: string[]): string {
  const highest = Math.max(0, ...ids.map((id) => Number(id.split("-")[1]) || 0));
  return `${prefix}-${String(highest + 1).padStart(5, "0")}`;
}

function messageFrom(error: unknown): string {
  return error instanceof Error ? error.message : "Ocorreu um erro inesperado.";
}

export function FacilitiesApp() {
  const [requests, setRequests] = useState<FacilityRequest[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [activeTab, setActiveTab] = useState<Tab>("requests");
  const [facilitiesMode, setFacilitiesMode] = useState(false);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [selectedRequest, setSelectedRequest] = useState<FacilityRequest | null>(null);
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);

  useEffect(() => {
    try {
      const data = loadFacilitiesData();
      setRequests(data.requests);
      setExpenses(data.expenses);
      setReady(true);
    } catch (error) {
      setLoadError(messageFrom(error));
    }
  }, []);

  async function handleRequestSubmit(draft: RequestDraft, files: File[]) {
    const attachments = await saveAttachments(files);
    const now = new Date().toISOString();
    const request: FacilityRequest = {
      ...draft,
      id: nextId(
        "FAC",
        requests.map((item) => item.id),
      ),
      status: "Não visualizada",
      created: now,
      updated: now,
      reason: "",
      report: "",
      responsible: "",
      attachments,
      history: [
        {
          status: "Não visualizada",
          date: now,
          by: "Sistema",
          note: "Solicitação registrada.",
        },
      ],
    };
    const nextRequests = [...requests, request];
    saveRequests(nextRequests);
    setRequests(nextRequests);
    setActiveTab("requests");
    setFeedback(`Solicitação registrada com o protocolo ${request.id}.`);
  }

  function handleExpenseAdd(draft: {
    title: string;
    base: string;
    dueDate: string;
    amount: number;
  }) {
    if (draft.amount <= 0) throw new Error("O valor precisa ser maior que zero.");
    const expense: Expense = {
      ...draft,
      id: nextId(
        "FIN",
        expenses.map((item) => item.id),
      ),
      status: "Pendente",
      history: [],
    };
    const nextExpenses = [...expenses, expense];
    saveExpenses(nextExpenses);
    setExpenses(nextExpenses);
    setFeedback(`Vencimento de ${expense.title} adicionado ao calendário.`);
  }

  function handlePaymentToggle(id: string) {
    const expense = expenses.find((item) => item.id === id);
    if (!expense) throw new Error("O vencimento não foi encontrado.");

    const status: PaymentStatus = expense.status === "Pago" ? "Pendente" : "Pago";
    const now = new Date().toISOString();
    const nextExpenses = expenses.map((item) =>
      item.id === id
        ? {
            ...item,
            status,
            history: [
              ...item.history,
              {
                status,
                date: now,
                by: "Usuário",
                note: `Despesa marcada como ${status.toLowerCase()}.`,
              },
            ],
          }
        : item,
    );
    saveExpenses(nextExpenses);
    setExpenses(nextExpenses);
    setFeedback(`${expense.title} marcada como ${status.toLowerCase()}.`);
  }

  function handleStatusUpdate(
    id: string,
    status: RequestStatus,
    responsible: string,
    note: string,
    divergenceEmails: string,
    report: string,
  ) {
    const request = requests.find((item) => item.id === id);
    if (!request) throw new Error("A solicitação não foi encontrada.");
    const now = new Date().toISOString();
    const nextRequests = requests.map((item) =>
      item.id === id
        ? {
            ...item,
            status,
            updated: now,
            reason: ["Pausada", "Em divergência", "Aguardando solicitante"].includes(status)
              ? note
              : "",
            responsible,
            report,
            divergenceEmails:
              status === "Em divergência" ? divergenceEmails : item.divergenceEmails,
            history: [
              ...item.history,
              {
                status,
                date: now,
                by: responsible,
                note: note || "Status atualizado.",
              },
            ],
          }
        : item,
    );
    saveRequests(nextRequests);
    setRequests(nextRequests);
    setFeedback(`Solicitação ${id} atualizada.`);

    if (status === "Em divergência") {
      const recipients = [request.email, ...divergenceEmails.split(",")]
        .map((email) => email.trim())
        .filter(Boolean)
        .join(",");
      const subject = encodeURIComponent(`Divergência na solicitação ${request.id}`);
      const body = encodeURIComponent(
        `Olá!\n\nIdentificamos uma divergência na solicitação ${request.id} - ${request.subject}.\n\nMotivo: ${note}\n\nAtenciosamente,\nFacilities`,
      );
      if (window.confirm("Atualização registrada. Deseja preparar um e-mail para os envolvidos?")) {
        window.location.href = `mailto:${encodeURIComponent(recipients)}?subject=${subject}&body=${body}`;
      }
    }
  }

  async function handleSaveReport(id: string, responsible: string, report: string, files: File[]) {
    const request = requests.find((item) => item.id === id);
    if (!request) throw new Error("A solicitação não foi encontrada.");

    const newAttachments = await saveAttachments(files);
    const now = new Date().toISOString();
    const nextRequests = requests.map((item) =>
      item.id === id
        ? {
            ...item,
            report,
            responsible,
            updated: now,
            attachments: [...item.attachments, ...newAttachments],
            history: [
              ...item.history,
              {
                status: item.status,
                date: now,
                by: responsible,
                note: `Relatório atualizado${newAttachments.length ? ` com ${newAttachments.length} anexo(s)` : ""}.`,
              },
            ],
          }
        : item,
    );
    saveRequests(nextRequests);
    setRequests(nextRequests);
    setFeedback("Relatório de atendimento salvo.");
  }

  async function handleDownload(id: string) {
    try {
      const { name, blob } = await readAttachment(id);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = name;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      setFeedback(messageFrom(error));
    }
  }

  function enterFacilities() {
    if (facilitiesMode) {
      setFacilitiesMode(false);
      setActiveTab("requests");
      setFeedback("");
      return;
    }
    setFacilitiesMode(true);
    setActiveTab("calendar");
    setFeedback("");
  }

  function navigate(tab: Tab) {
    if ((tab === "calendar" || tab === "treatment") && !facilitiesMode) return;
    setActiveTab(tab);
    setFeedback("");
  }

  if (loadError) {
    return (
      <main className="startup-error">
        <h1>Não foi possível abrir a Central</h1>
        <p>{loadError}</p>
        <p>Confira se o armazenamento local do navegador está habilitado e recarregue a página.</p>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a aria-label="Central de Facilities, início" className="brand" href="/">
          <span className="brand-mark">
            <Wrench aria-hidden="true" size={22} />
          </span>
          <span>
            <strong>CENTRAL DE FACILITIES</strong>
            <small>Solicitações e acompanhamento de serviços</small>
          </span>
        </a>
        <button
          className={`facilities-access ${facilitiesMode ? "is-active" : ""}`}
          disabled={!ready}
          onClick={enterFacilities}
          type="button"
        >
          <CalendarDays aria-hidden="true" size={17} />
          {facilitiesMode ? "Voltar às solicitações" : "Acesso Facilities"}
        </button>
      </header>

      <div className="main-content">
        <section className="hero">
          <div className="hero-icon">
            {facilitiesMode ? (
              <CalendarDays aria-hidden="true" size={22} />
            ) : (
              <ClipboardList aria-hidden="true" size={22} />
            )}
          </div>
          <div>
            <p className="eyebrow">
              {facilitiesMode ? "ÁREA DO FACILITIES" : "CENTRAL DE SERVIÇOS"}
            </p>
            <h1>{facilitiesMode ? "Calendário financeiro" : "Atendimento de Facilities"}</h1>
            <p>
              {facilitiesMode
                ? "Acompanhe vencimentos, valores e situação dos pagamentos das bases."
                : "Registre uma necessidade, consulte solicitações e acompanhe o andamento dos atendimentos."}
            </p>
          </div>
        </section>

        <nav aria-label="Navegação principal" className="tabs">
          <button
            aria-current={activeTab === "requests" ? "page" : undefined}
            className={activeTab === "requests" ? "active" : ""}
            onClick={() => navigate("requests")}
            type="button"
          >
            <ClipboardList aria-hidden="true" size={17} />
            Solicitações registradas
          </button>
          <button
            aria-current={activeTab === "new" ? "page" : undefined}
            className={activeTab === "new" ? "active" : ""}
            onClick={() => navigate("new")}
            type="button"
          >
            <Plus aria-hidden="true" size={17} />
            Nova solicitação
          </button>
          {facilitiesMode && (
            <>
              <button
                aria-current={activeTab === "calendar" ? "page" : undefined}
                className={activeTab === "calendar" ? "active" : ""}
                onClick={() => navigate("calendar")}
                type="button"
              >
                <CalendarDays aria-hidden="true" size={17} />
                Calendário financeiro
              </button>
              <button
                aria-current={activeTab === "treatment" ? "page" : undefined}
                className={activeTab === "treatment" ? "active" : ""}
                onClick={() => navigate("treatment")}
                type="button"
              >
                <Wrench aria-hidden="true" size={17} />
                Tratar solicitações
              </button>
            </>
          )}
        </nav>

        {feedback && (
          <output className="feedback-banner">
            <span>{feedback}</span>
            <button aria-label="Dispensar aviso" onClick={() => setFeedback("")} type="button">
              ×
            </button>
          </output>
        )}

        {!ready ? (
          <div aria-live="polite" className="loading-panel">
            Carregando solicitações e vencimentos...
          </div>
        ) : (
          <>
            {activeTab === "requests" && (
              <RequestList requests={requests} onDetails={setSelectedRequest} />
            )}
            {activeTab === "new" && (
              <RequestForm onCancel={() => navigate("requests")} onSubmit={handleRequestSubmit} />
            )}
            {activeTab === "calendar" && facilitiesMode && (
              <ExpenseCalendar
                expenses={expenses}
                onAdd={handleExpenseAdd}
                onHistory={setSelectedExpense}
                onToggle={handlePaymentToggle}
              />
            )}
            {activeTab === "treatment" && facilitiesMode && (
              <TreatmentPanel
                onDetails={setSelectedRequest}
                onDownload={handleDownload}
                onSaveReport={handleSaveReport}
                onStatusUpdate={handleStatusUpdate}
                requests={requests}
              />
            )}
          </>
        )}
      </div>

      <footer className="app-footer">
        <span>Central de Facilities · Protótipo local</span>
        <span>Dados armazenados neste navegador</span>
      </footer>

      {selectedRequest && (
        <RequestDetails
          onClose={() => setSelectedRequest(null)}
          onDownload={handleDownload}
          request={selectedRequest}
        />
      )}
      {selectedExpense && (
        <ExpenseHistory expense={selectedExpense} onClose={() => setSelectedExpense(null)} />
      )}
    </main>
  );
}
