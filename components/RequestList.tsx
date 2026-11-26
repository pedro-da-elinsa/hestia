"use client";

import { ArrowUpRight, Paperclip } from "lucide-react";
import { useMemo, useState } from "react";
import { BASES, type FacilityRequest, REQUEST_STATUSES } from "@/lib/facilities";
import { formatDateTime, statusClass } from "@/lib/format";

interface RequestListProps {
  requests: FacilityRequest[];
  onDetails: (request: FacilityRequest) => void;
}

export function RequestList({ requests, onDetails }: RequestListProps) {
  const [query, setQuery] = useState("");
  const [base, setBase] = useState("");
  const [status, setStatus] = useState("");

  const filteredRequests = useMemo(
    () =>
      requests
        .filter((request) => {
          const searchText =
            `${request.id} ${request.subject} ${request.base} ${request.type}`.toLowerCase();
          return (
            (!query || searchText.includes(query.toLowerCase())) &&
            (!base || request.base === base) &&
            (!status || request.status === status)
          );
        })
        .sort((a, b) => b.created.localeCompare(a.created)),
    [base, query, requests, status],
  );

  const received = requests.filter((request) => request.status === "Não visualizada").length;
  const working = requests.filter((request) => request.status === "Em tratamento").length;
  const paused = requests.filter((request) => request.status === "Pausada").length;

  return (
    <>
      <div className="metric-grid">
        <article className="metric-card">
          <span>Total de solicitações</span>
          <strong>{requests.length}</strong>
        </article>
        <article className="metric-card">
          <span>Recebidas</span>
          <strong>{received}</strong>
        </article>
        <article className="metric-card">
          <span>Em tratamento</span>
          <strong>{working}</strong>
        </article>
        <article className="metric-card">
          <span>Pausadas</span>
          <strong>{paused}</strong>
        </article>
      </div>

      <section className="panel request-list-panel">
        <div className="panel-heading">
          <div>
            <h2>Demandas registradas</h2>
            <p>Consulte protocolos e acompanhe o andamento das solicitações.</p>
          </div>
        </div>
        <div className="filters">
          <label className="sr-only" htmlFor="request-search">
            Buscar solicitação
          </label>
          <input
            id="request-search"
            onChange={(event) => setQuery(event.currentTarget.value)}
            placeholder="Buscar protocolo ou assunto"
            value={query}
          />
          <label className="sr-only" htmlFor="request-base-filter">
            Filtrar por base
          </label>
          <select
            id="request-base-filter"
            onChange={(event) => setBase(event.currentTarget.value)}
            value={base}
          >
            <option value="">Todas as bases</option>
            {BASES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <label className="sr-only" htmlFor="request-status-filter">
            Filtrar por status
          </label>
          <select
            id="request-status-filter"
            onChange={(event) => setStatus(event.currentTarget.value)}
            value={status}
          >
            <option value="">Todos os status</option>
            {REQUEST_STATUSES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
        <p className="panel-note">
          Os dados de contato são exibidos somente na visualização detalhada. Não inclua informações
          pessoais sensíveis.
        </p>
        {filteredRequests.length ? (
          <div className="request-list">
            {filteredRequests.map((request) => (
              <article className="request-card" key={request.id}>
                <div className="request-card-content">
                  <p className="eyebrow">
                    {request.id} <span aria-hidden="true">·</span> {formatDateTime(request.created)}
                  </p>
                  <h3>{request.subject}</h3>
                  <p className="request-meta">
                    {request.type} <span aria-hidden="true">·</span> {request.area}{" "}
                    <span aria-hidden="true">·</span> {request.base}
                    {request.place ? ` · ${request.place}` : ""}
                  </p>
                  <p className="request-meta">Solicitante: {request.name}</p>
                </div>
                <div className="request-card-aside">
                  <span className={`status-pill ${statusClass(request.status)}`}>
                    {request.status}
                  </span>
                  {request.attachments.length > 0 && (
                    <span className="attachment-count">
                      <Paperclip aria-hidden="true" size={14} />
                      {request.attachments.length}
                    </span>
                  )}
                  <button
                    className="button-secondary details-button"
                    onClick={() => onDetails(request)}
                    type="button"
                  >
                    Ver detalhes <ArrowUpRight aria-hidden="true" size={15} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="empty-state">Nenhuma solicitação encontrada com esses filtros.</p>
        )}
      </section>
    </>
  );
}
