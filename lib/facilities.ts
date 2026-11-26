export const BASES = [
  "Paragominas",
  "Mãe do Rio",
  "Altamira",
  "Abaetetuba",
  "Itaituba",
  "Monte Alegre",
  "Santarém",
] as const;

export const REQUEST_TYPES = [
  "Manutenção",
  "Supervisão",
  "Solicitação de materiais",
  "Outros serviços",
] as const;

export const REQUEST_AREAS = [
  "Escritório",
  "Copa",
  "Eletrodomésticos",
  "Outros ambientes",
] as const;

export const REQUEST_STATUSES = [
  "Não visualizada",
  "Recebida",
  "Em tratamento",
  "Aguardando solicitante",
  "Em divergência",
  "Pausada",
  "Concluída",
  "Cancelada",
] as const;

export type RequestType = (typeof REQUEST_TYPES)[number];
export type RequestArea = (typeof REQUEST_AREAS)[number];
export type RequestStatus = (typeof REQUEST_STATUSES)[number];
export type PaymentStatus = "Pendente" | "Pago";

export interface AttachmentRef {
  id: string;
  name: string;
  type: string;
}

export interface RequestHistory {
  status: RequestStatus;
  date: string;
  by: string;
  note: string;
}

export interface FacilityRequest {
  id: string;
  name: string;
  email: string;
  department: string;
  role: string;
  base: string;
  place: string;
  type: RequestType;
  area: RequestArea;
  subject: string;
  description: string;
  status: RequestStatus;
  created: string;
  updated: string;
  reason: string;
  report: string;
  responsible: string;
  divergenceEmails?: string;
  attachments: AttachmentRef[];
  history: RequestHistory[];
}

export interface RequestDraft {
  name: string;
  email: string;
  department: string;
  role: string;
  base: string;
  place: string;
  type: RequestType;
  area: RequestArea;
  subject: string;
  description: string;
}

export interface PaymentHistory {
  status: PaymentStatus;
  date: string;
  by: string;
  note: string;
}

export interface Expense {
  id: string;
  title: string;
  base: string;
  dueDate: string;
  amount: number;
  status: PaymentStatus;
  history: PaymentHistory[];
}

export interface FacilitiesData {
  requests: FacilityRequest[];
  expenses: Expense[];
}

export function createSeedData(): FacilitiesData {
  const now = Date.now();
  const firstCreated = new Date(now - 86_400_000 * 3).toISOString();
  const firstUpdated = new Date(now - 86_400_000).toISOString();
  const secondCreated = new Date(now - 86_400_000 * 2).toISOString();
  const secondUpdated = new Date(now - 3_600_000 * 5).toISOString();

  return {
    requests: [
      {
        id: "FAC-00001",
        name: "Solicitante de demonstração",
        email: "demo@grupoamperelinsa.com",
        department: "Operações",
        role: "Supervisor",
        base: "Paragominas",
        place: "Sala de operações",
        type: "Manutenção",
        area: "Escritório",
        subject: "Manutenção de ar-condicionado",
        description: "Equipamento da sala de operações não está refrigerando adequadamente.",
        status: "Pausada",
        created: firstCreated,
        updated: firstUpdated,
        reason: "Aguardando disponibilidade de peça para manutenção.",
        report: "",
        responsible: "",
        attachments: [],
        history: [
          {
            status: "Não visualizada",
            date: firstCreated,
            by: "Sistema",
            note: "Solicitação registrada.",
          },
          {
            status: "Em tratamento",
            date: new Date(now - 86_400_000 * 2).toISOString(),
            by: "Facilities",
            note: "Atendimento iniciado.",
          },
          {
            status: "Pausada",
            date: firstUpdated,
            by: "Facilities",
            note: "Aguardando disponibilidade de peça para manutenção.",
          },
        ],
      },
      {
        id: "FAC-00002",
        name: "Solicitante de demonstração",
        email: "demo2@grupoamperelinsa.com",
        department: "Administrativo",
        role: "Analista",
        base: "Mãe do Rio",
        place: "Recepção",
        type: "Manutenção",
        area: "Escritório",
        subject: "Reparo de iluminação",
        description: "Uma luminária está apresentando falhas.",
        status: "Em tratamento",
        created: secondCreated,
        updated: secondUpdated,
        reason: "",
        report: "",
        responsible: "",
        attachments: [],
        history: [
          {
            status: "Não visualizada",
            date: secondCreated,
            by: "Sistema",
            note: "Solicitação registrada.",
          },
          {
            status: "Em tratamento",
            date: secondUpdated,
            by: "Facilities",
            note: "Equipe acionada.",
          },
        ],
      },
    ],
    expenses: [
      {
        id: "FIN-00001",
        title: "Energia elétrica",
        base: "Paragominas",
        dueDate: `${localMonth(new Date())}-15`,
        amount: 1250,
        status: "Pendente",
        history: [],
      },
      {
        id: "FIN-00002",
        title: "Internet",
        base: "Mãe do Rio",
        dueDate: `${localMonth(new Date())}-20`,
        amount: 299.9,
        status: "Pendente",
        history: [],
      },
    ],
  };
}

export function localMonth(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export function localDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
