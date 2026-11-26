"use client";

import { FileUp } from "lucide-react";
import { type FormEvent, useState } from "react";
import {
  BASES,
  REQUEST_AREAS,
  REQUEST_TYPES,
  type RequestArea,
  type RequestDraft,
  type RequestType,
} from "@/lib/facilities";

const typeDescriptions: Record<RequestType, string> = {
  Manutenção: "Reparos e serviços de infraestrutura.",
  Supervisão: "Vistorias, inspeções e acompanhamento.",
  "Solicitação de materiais": "Equipamentos, peças e materiais.",
  "Outros serviços": "Outras demandas de Facilities.",
};

const areaDescriptions: Record<RequestArea, string> = {
  Escritório: "Salas, recepção e áreas de trabalho.",
  Copa: "Copa, cozinha e espaço de refeição.",
  Eletrodomésticos: "Geladeira, micro-ondas e outros.",
  "Outros ambientes": "Outro espaço da base.",
};

function isRequestType(value: string): value is RequestType {
  return REQUEST_TYPES.some((option) => option === value);
}

function isRequestArea(value: string): value is RequestArea {
  return REQUEST_AREAS.some((option) => option === value);
}

interface RequestFormProps {
  onSubmit: (draft: RequestDraft, files: File[]) => Promise<void>;
  onCancel: () => void;
}

export function RequestForm({ onSubmit, onCancel }: RequestFormProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const form = event.currentTarget;
    const values = new FormData(form);
    const typeValue = String(values.get("type") ?? "");
    const areaValue = String(values.get("area") ?? "");
    if (!isRequestType(typeValue) || !isRequestArea(areaValue)) {
      setError("Selecione o tipo e o local da solicitação.");
      return;
    }

    const draft: RequestDraft = {
      name: String(values.get("name") ?? "").trim(),
      email: String(values.get("email") ?? "").trim(),
      department: String(values.get("department") ?? "").trim(),
      role: String(values.get("role") ?? "").trim(),
      base: String(values.get("base") ?? ""),
      place: String(values.get("place") ?? "").trim(),
      type: typeValue,
      area: areaValue,
      subject: String(values.get("subject") ?? "").trim(),
      description: String(values.get("description") ?? "").trim(),
    };

    if (!/^[A-Za-z0-9._%+-]+@grupoamperelinsa\.com$/i.test(draft.email)) {
      setError("Informe seu e-mail corporativo com final @grupoamperelinsa.com.");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(draft, files);
      form.reset();
      setFiles([]);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Não foi possível registrar a solicitação.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="request-form" onSubmit={handleSubmit}>
      <section className="panel form-section">
        <div className="section-heading">
          <span className="section-step">01</span>
          <div>
            <h2>Dados do solicitante</h2>
            <p>Identifique a pessoa e a base que precisa do atendimento.</p>
          </div>
        </div>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="request-name">Nome completo *</label>
            <input
              autoComplete="name"
              id="request-name"
              maxLength={120}
              name="name"
              placeholder="Nome do solicitante"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="request-email">E-mail corporativo *</label>
            <input
              autoComplete="email"
              id="request-email"
              maxLength={180}
              name="email"
              pattern="^[A-Za-z0-9._%+-]+@grupoamperelinsa\.com$"
              placeholder="seunome@grupoamperelinsa.com"
              required
              title="Utilize seu e-mail corporativo @grupoamperelinsa.com"
              type="email"
            />
          </div>
          <div className="field">
            <label htmlFor="request-department">Departamento *</label>
            <input
              id="request-department"
              maxLength={100}
              name="department"
              placeholder="Ex.: Operações"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="request-role">Função / cargo *</label>
            <input
              id="request-role"
              maxLength={100}
              name="role"
              placeholder="Ex.: Supervisor"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="request-base">Base de atendimento *</label>
            <select defaultValue="" id="request-base" name="base" required>
              <option disabled value="">
                Selecione a base
              </option>
              {BASES.map((base) => (
                <option key={base} value={base}>
                  {base}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="request-place">Local específico</label>
            <input
              id="request-place"
              maxLength={150}
              name="place"
              placeholder="Ex.: sala de operações"
            />
          </div>
        </div>
      </section>

      <section className="panel form-section">
        <div className="section-heading">
          <span className="section-step">02</span>
          <div>
            <h2>Tipo e área da solicitação</h2>
            <p>Escolha o serviço e o local em um único cartão de classificação.</p>
          </div>
        </div>
        <fieldset className="classification-fieldset">
          <legend>O que você precisa e onde fica? *</legend>
          <div className="classification-group">
            <p className="choice-caption">Tipo de serviço</p>
            <div className="choice-grid">
              {REQUEST_TYPES.map((type, index) => (
                <div className="choice" key={type}>
                  <input
                    id={`request-type-${index}`}
                    name="type"
                    required={index === 0}
                    type="radio"
                    value={type}
                  />
                  <label htmlFor={`request-type-${index}`}>
                    <strong>{type === "Solicitação de materiais" ? "Materiais" : type}</strong>
                    <span>{typeDescriptions[type]}</span>
                  </label>
                </div>
              ))}
            </div>
          </div>
          <div className="classification-group">
            <p className="choice-caption">Área de atendimento</p>
            <div className="choice-grid">
              {REQUEST_AREAS.map((area, index) => (
                <div className="choice" key={area}>
                  <input
                    id={`request-area-${index}`}
                    name="area"
                    required={index === 0}
                    type="radio"
                    value={area}
                  />
                  <label htmlFor={`request-area-${index}`}>
                    <strong>{area}</strong>
                    <span>{areaDescriptions[area]}</span>
                  </label>
                </div>
              ))}
            </div>
          </div>
        </fieldset>
      </section>

      <section className="panel form-section">
        <div className="section-heading">
          <span className="section-step">03</span>
          <div>
            <h2>Descrição e documentos</h2>
            <p>Conte o que precisa ser feito e inclua arquivos que ajudem no atendimento.</p>
          </div>
        </div>
        <div className="field">
          <label htmlFor="request-subject">Assunto da solicitação *</label>
          <input
            id="request-subject"
            maxLength={150}
            name="subject"
            placeholder="Ex.: Manutenção de iluminação"
            required
          />
        </div>
        <div className="field">
          <label htmlFor="request-description">Descrição detalhada *</label>
          <textarea
            id="request-description"
            maxLength={3000}
            name="description"
            placeholder="Explique o que precisa ser realizado e outras informações importantes."
            required
            rows={5}
          />
        </div>
        <div className="field">
          <label htmlFor="request-files">Relatórios e documentos</label>
          <div className="upload-field">
            <FileUp aria-hidden="true" size={20} />
            <input
              accept=".pdf,.doc,.docx,.ppt,.pptx,image/*"
              id="request-files"
              multiple
              onChange={(event) => setFiles(Array.from(event.currentTarget.files ?? []))}
              type="file"
            />
          </div>
          <p className="field-hint">
            PDF, Word, PowerPoint e imagens. Os arquivos ficam neste navegador neste protótipo.
          </p>
          {files.length > 0 && (
            <ul className="selected-files">
              {files.map((file) => (
                <li key={`${file.name}-${file.lastModified}`}>{file.name}</li>
              ))}
            </ul>
          )}
        </div>
        <div className="notice">
          Não inclua senhas, documentos pessoais ou informações confidenciais. A solicitação ficará
          visível para consulta neste navegador.
        </div>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="form-actions">
          <button className="button-primary" disabled={submitting} type="submit">
            {submitting ? "Enviando..." : "Enviar solicitação"}
          </button>
          <button className="button-secondary" onClick={onCancel} type="button">
            Cancelar
          </button>
        </div>
      </section>
    </form>
  );
}
