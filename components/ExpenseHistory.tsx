"use client";

import { History } from "lucide-react";
import { Modal } from "@/components/Modal";
import type { Expense } from "@/lib/facilities";
import { formatDateTime } from "@/lib/format";

interface ExpenseHistoryProps {
  expense: Expense;
  onClose: () => void;
}

export function ExpenseHistory({ expense, onClose }: ExpenseHistoryProps) {
  return (
    <Modal onClose={onClose} title={`Histórico · ${expense.title}`}>
      {expense.history.length ? (
        <ol className="timeline history-list">
          {expense.history.map((event, index) => (
            <li className="timeline-event" key={`${event.date}-${index}`}>
              <b>
                <History aria-hidden="true" size={15} /> {event.status}
              </b>
              <small>
                {formatDateTime(event.date)} · {event.by}
              </small>
              <span>{event.note}</span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="empty-state">Nenhuma alteração de pagamento registrada.</p>
      )}
    </Modal>
  );
}
