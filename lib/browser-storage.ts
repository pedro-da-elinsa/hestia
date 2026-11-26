import { z } from "zod";
import {
  type AttachmentRef,
  createSeedData,
  type Expense,
  type FacilitiesData,
  type FacilityRequest,
  REQUEST_AREAS,
  REQUEST_STATUSES,
  REQUEST_TYPES,
} from "@/lib/facilities";

const REQUESTS_KEY = "facilities_demo_v1";
const EXPENSES_KEY = "facilities_expenses_v1";
const FILES_DB = "hestia_facilities_files_v1";
const FILES_STORE = "attachments";

const attachmentSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.string(),
});

const requestHistorySchema = z.object({
  status: z.enum(REQUEST_STATUSES),
  date: z.string(),
  by: z.string(),
  note: z.string(),
});

const requestSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  department: z.string(),
  role: z.string(),
  base: z.string(),
  place: z.string().default(""),
  type: z.enum(REQUEST_TYPES).default("Outros serviços"),
  area: z.enum(REQUEST_AREAS).default("Outros ambientes"),
  subject: z.string(),
  description: z.string(),
  status: z.enum(REQUEST_STATUSES),
  created: z.string(),
  updated: z.string(),
  reason: z.string().default(""),
  report: z.string().default(""),
  responsible: z.string().default(""),
  divergenceEmails: z.string().optional(),
  attachments: z.array(attachmentSchema).default([]),
  history: z.array(requestHistorySchema).default([]),
});

const paymentHistorySchema = z.object({
  status: z.enum(["Pendente", "Pago"]),
  date: z.string(),
  by: z.string(),
  note: z.string(),
});

const expenseSchema = z.object({
  id: z.string(),
  title: z.string(),
  base: z.string(),
  dueDate: z.string(),
  amount: z.number().finite().nonnegative(),
  status: z.enum(["Pendente", "Pago"]),
  history: z.array(paymentHistorySchema).default([]),
});

function readCollection<T>(key: string, schema: z.ZodType<T[]>, seed: T[], label: string): T[] {
  try {
    const stored = window.localStorage.getItem(key);
    if (stored === null) {
      window.localStorage.setItem(key, JSON.stringify(seed));
      return seed;
    }

    const parsed: unknown = JSON.parse(stored);
    const result = schema.safeParse(parsed);
    if (!result.success) {
      throw new Error(result.error.issues[0]?.message ?? "Formato de dados inválido.");
    }
    return result.data;
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Erro desconhecido.";
    throw new Error(`Não foi possível carregar ${label}: ${detail}`);
  }
}

export function loadFacilitiesData(): FacilitiesData {
  const seed = createSeedData();
  return {
    requests: readCollection(
      REQUESTS_KEY,
      z.array(requestSchema),
      seed.requests,
      "as solicitações",
    ),
    expenses: readCollection(
      EXPENSES_KEY,
      z.array(expenseSchema),
      seed.expenses,
      "o calendário financeiro",
    ),
  };
}

export function saveRequests(requests: FacilityRequest[]): void {
  try {
    window.localStorage.setItem(REQUESTS_KEY, JSON.stringify(requests));
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Erro desconhecido.";
    throw new Error(`Não foi possível salvar as solicitações: ${detail}`);
  }
}

export function saveExpenses(expenses: Expense[]): void {
  try {
    window.localStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Erro desconhecido.";
    throw new Error(`Não foi possível salvar o calendário financeiro: ${detail}`);
  }
}

function openFilesDatabase(): Promise<IDBDatabase> {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(new Error("Este navegador não oferece armazenamento de anexos."));
  }

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(FILES_DB, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(FILES_STORE)) {
        request.result.createObjectStore(FILES_STORE, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("Não foi possível abrir o armazenamento de anexos."));
  });
}

export async function saveAttachments(files: File[]): Promise<AttachmentRef[]> {
  if (files.length === 0) return [];

  const database = await openFilesDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(FILES_STORE, "readwrite");
    const store = transaction.objectStore(FILES_STORE);
    const attachments = files.map((file) => {
      const id = crypto.randomUUID();
      store.add({ id, name: file.name, type: file.type, blob: file });
      return { id, name: file.name, type: file.type };
    });

    transaction.oncomplete = () => resolve(attachments);
    transaction.onerror = () =>
      reject(transaction.error ?? new Error("Não foi possível salvar os anexos."));
    transaction.onabort = () =>
      reject(transaction.error ?? new Error("O salvamento dos anexos foi cancelado."));
  });
}

export async function readAttachment(id: string): Promise<{ name: string; blob: Blob }> {
  const database = await openFilesDatabase();
  return new Promise((resolve, reject) => {
    const request = database.transaction(FILES_STORE, "readonly").objectStore(FILES_STORE).get(id);
    request.onsuccess = () => {
      const result: unknown = request.result;
      if (
        typeof result === "object" &&
        result !== null &&
        "name" in result &&
        typeof result.name === "string" &&
        "blob" in result &&
        result.blob instanceof Blob
      ) {
        resolve({ name: result.name, blob: result.blob });
        return;
      }
      reject(new Error("O anexo não foi encontrado neste navegador."));
    };
    request.onerror = () => reject(request.error ?? new Error("Não foi possível ler o anexo."));
  });
}
