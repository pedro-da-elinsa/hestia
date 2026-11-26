"use client";

import { CalendarClock, History, MapPin, UserRound } from "lucide-react";
import { AttachmentLinks } from "@/components/AttachmentLinks";
import { Modal } from "@/components/Modal";
import type { FacilityRequest } from "@/lib/facilities";
import { formatDateTime, statusClass } from "@/lib/format";

interface RequestDetailsProps {
  request: FacilityRequest;
  onClose: () => void;
  onDownload: (id: string) => void;
}

export function RequestDetails({ request, onClose, onDownload }: RequestDetailsProps) {
  return (
    <Modal onClose={onClose} title={`${request.id} · ${request.subject}`}>
      <div className="detail-content">
        <span className={`status-pill ${statusClass(request.status)}`}>{request.status}</span>
        <div className="detail-grid">
          <p>
            <b>Tipo e área</b>
            <span>
              {request.type} · {request.area}
            </span>
          </p>
          <p>
            <b>
              <MapPin aria-hidden="true" size={15} /> Base e local
            </b>
            <span>
              {request.base}
              {request.place ? ` · ${request.place}` : ""}
            </span>
          </p>
          <p>
            <b>
              <UserRound aria-hidden="true" size={15} /> Solicitante
            </b>
            <span>
              {request.name} · {request.department} · {request.role}
            </span>
          </p>
          <p>
            <b>E-mail</b>
            <span>{request.email}</span>
          </p>
          <p>
            <b>
              <CalendarClock aria-hidden="true" size={15} /> Aberta em
            </b>
            <span>{formatDateTime(request.created)}</span>
          </p>
        </div>
        <section className="detail-section">
          <h3>Descrição</h3>
          <p className="report-copy">{request.description}</p>
        </section>
        <section className="detail-section">
          <h3>Relatório de atendimento</h3>
          {request.report ? (
            <>
              <p className="report-copy">{request.report}</p>
              <p className="field-hint">Responsável: {request.responsible || "Não informado"}</p>
            </>
          ) : (
            <p className="muted-copy">Ainda não há relatório de atendimento.</p>
          )}
        </section>
        <section className="detail-section">
          <h3>Anexos</h3>
          <AttachmentLinks attachments={request.attachments} onDownload={onDownload} />
        </section>
        {request.reason && (
          <div className="notice">
            <b>Justificativa / observação:</b> {request.reason}
          </div>
        )}
        <section className="detail-section">
          <h3>
            <History aria-hidden="true" size={17} /> Histórico de movimentações
          </h3>
          <ol className="timeline">
            {request.history.map((event, index) => (
              <li className="timeline-event" key={`${event.date}-${index}`}>
                <b>{event.status}</b>
                <small>
                  {formatDateTime(event.date)} · {event.by}
                </small>
                <span>{event.note}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </Modal>
  );
}
