"use client";

import { FilePlus2, PencilLine } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { AttachmentLinks } from "@/components/AttachmentLinks";
import { type FacilityRequest, REQUEST_STATUSES, type RequestStatus } from "@/lib/facilities";

interface TreatmentPanelProps {
  requests: FacilityRequest[];
  onStatusUpdate: (
    id: string,
    status: RequestStatus,
    responsible: string,
    note: string,
    divergenceEmails: string,
    report: string,
  ) => void;
  onSaveReport: (id: string, responsible: string, report: string, files: File[]) => Promise<void>;
  onDetails: (request: FacilityRequest) => void;
  onDownload: (id: string) => void;
}

function isRequestStatus(value: string): value is RequestStatus {
  return REQUEST_STATUSES.some((status) => status === value);
}

function TreatmentCard({
  request,
  onStatusUpdate,
  onSaveReport,
  onDetails,
  onDownload,
}: TreatmentPanelProps & { request: FacilityRequest }) {
  const [status, setStatus] = useState<RequestStatus>(request.status);
  const [responsible, setResponsible] = useState(request.responsible);
  const [note, setNote] = useState("");
  const [emails, setEmails] = useState(request.divergenceEmails ?? "");
  const [report, setReport] = useState(request.report);
  const [files, setFiles] = useState<File[]>([]);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [savingReport, setSavingReport] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setStatus(request.status);
    setResponsible(request.responsible);
    setReport(request.report);
    setEmails(request.divergenceEmails ?? "");
  }, [request]);

  function handleStatusSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setFeedback("");
    const name = responsible.trim();
    const reason = note.trim();

    if (!name) {
      setError("Informe o responsável pela alteração.");
      return;
    }
    if (["Pausada", "Em divergência"].includes(status) && !reason) {
      setError("Informe a justificativa para a pausa ou divergência.");
      return;
    }
    if (!reason && !["Concluída", "Cancelada"].includes(status)) {
      setError("Informe uma observação para registrar no histórico.");
      return;
    }

    try {
      onStatusUpdate(request.id, status, name, reason, emails.trim(), report.trim());
      setNote("");
      setFeedback("Atualização registrada no histórico.");
    } catch (updateError) {
      setError(
        updateError instanceof Error
          ? updateError.message
          : "Não foi possível salvar a atualização.",
      );
    }
  }

  async function handleSaveReport() {
    setError("");
    setFeedback("");
    const name = responsible.trim();
    if (!name) {
      setError("Informe o responsável pelo atendimento.");
      return;
    }

    setSavingReport(true);
    try {
      await onSaveReport(request.id, name, report.trim(), files);
      setFiles([]);
      if (fileInput.current) fileInput.current.value = "";
      setFeedback("Relatório e anexos salvos.");
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : "Não foi possível salvar o relatório.",
      );
    } finally {
      setSavingReport(false);
    }
  }

  return (
    <article className="treatment-card">
      <header className="treatment-card-heading">
        <div>
          <p className="eyebrow">
            {request.id} <span aria-hidden="true">·</span> {request.base}
          </p>
          <h3>{request.subject}</h3>
          <p className="request-meta">
            {request.type} · {request.area} · {request.name} · {request.department}
          </p>
        </div>
        <span className="status-pill">{request.status}</span>
      </header>
      <form className="treatment-form" onSubmit={handleStatusSubmit}>
        <div className="form-grid">
          <div className="field">
            <label htmlFor={`status-${request.id}`}>Novo status</label>
            <select
              id={`status-${request.id}`}
              onChange={(event) => {
                if (isRequestStatus(event.currentTarget.value)) {
                  setStatus(event.currentTarget.value);
                }
              }}
              value={status}
            >
              {REQUEST_STATUSES.filter((item) => item !== "Recebida").map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor={`responsible-${request.id}`}>Responsável pelo atendimento *</label>
            <input
              id={`responsible-${request.id}`}
              maxLength={120}
              onChange={(event) => setResponsible(event.currentTarget.value)}
              placeholder="Nome do integrante Facilities"
              value={responsible}
            />
          </div>
        </div>
        <div className="field">
          <label htmlFor={`note-${request.id}`}>
            Motivo / observação (obrigatório para pausa ou divergência)
          </label>
          <textarea
            id={`note-${request.id}`}
            onChange={(event) => setNote(event.currentTarget.value)}
            placeholder="Informe o motivo ou atualização"
            rows={3}
            value={note}
          />
        </div>
        <div className="field">
          <label htmlFor={`emails-${request.id}`}>E-mails de envolvidos (para divergência)</label>
          <input
            id={`emails-${request.id}`}
            onChange={(event) => setEmails(event.currentTarget.value)}
            placeholder="colega@empresa.com.br, outro@empresa.com.br"
            value={emails}
          />
        </div>
        <div className="field">
          <label htmlFor={`report-${request.id}`}>Relatório de atendimento</label>
          <textarea
            id={`report-${request.id}`}
            onChange={(event) => setReport(event.currentTarget.value)}
            placeholder="Descreva as ações realizadas, materiais utilizados e resultado do atendimento."
            rows={4}
            value={report}
          />
        </div>
        <div className="field">
          <label htmlFor={`files-${request.id}`}>Anexos complementares</label>
          <input
            accept=".pdf,.doc,.docx,.ppt,.pptx,image/*"
            id={`files-${request.id}`}
            multiple
            onChange={(event) => setFiles(Array.from(event.currentTarget.files ?? []))}
            ref={fileInput}
            type="file"
          />
        </div>
        {files.length > 0 && (
          <p className="field-hint">Novos arquivos: {files.map((file) => file.name).join(" · ")}</p>
        )}
        <div className="field">
          <p className="field-label">Anexos atuais</p>
          <AttachmentLinks attachments={request.attachments} onDownload={onDownload} />
        </div>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        {feedback && <output className="form-success">{feedback}</output>}
        <div className="form-actions">
          <button className="button-primary" type="submit">
            <PencilLine aria-hidden="true" size={16} />
            Salvar atualização / status
          </button>
          <button
            className="button-secondary"
            disabled={savingReport}
            onClick={handleSaveReport}
            type="button"
          >
            <FilePlus2 aria-hidden="true" size={16} />
            {savingReport ? "Salvando..." : "Salvar relatório e anexos"}
          </button>
          <button className="button-secondary" onClick={() => onDetails(request)} type="button">
            Ver histórico
          </button>
        </div>
      </form>
    </article>
  );
}

export function TreatmentPanel(props: TreatmentPanelProps) {
  return (
    <section className="panel treatment-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">ÁREA DO FACILITIES</span>
          <h2>Tratamento das solicitações</h2>
          <p>Atualize status, responsável, relatório e documentos do atendimento.</p>
        </div>
      </div>
      <div className="notice">
        Acesso demonstrativo neste protótipo. Em produção, proteja esta área com autenticação,
        permissões e auditoria no servidor.
      </div>
      {props.requests.length ? (
        <div className="treatment-list">
          {props.requests
            .slice()
            .sort((a, b) => b.created.localeCompare(a.created))
            .map((request) => (
              <TreatmentCard key={request.id} {...props} request={request} />
            ))}
        </div>
      ) : (
        <p className="empty-state">Ainda não há solicitações.</p>
      )}
    </section>
  );
}
