"use client";

import {
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  History,
  MapPin,
} from "lucide-react";
import { type FormEvent, useMemo, useState } from "react";
import { BASES, type Expense, localMonth } from "@/lib/facilities";
import { formatCurrency, formatDateHeading, formatMonthLabel, shiftMonth } from "@/lib/format";

interface ExpenseDraft {
  title: string;
  base: string;
  dueDate: string;
  amount: number;
}

interface ExpenseCalendarProps {
  expenses: Expense[];
  onAdd: (draft: ExpenseDraft) => void;
  onToggle: (id: string) => void;
  onHistory: (expense: Expense) => void;
}

export function ExpenseCalendar({ expenses, onAdd, onToggle, onHistory }: ExpenseCalendarProps) {
  const [month, setMonth] = useState(() => localMonth(new Date()));
  const [base, setBase] = useState("");
  const [error, setError] = useState("");

  const monthExpenses = useMemo(
    () =>
      expenses
        .filter((expense) => expense.dueDate.startsWith(month) && (!base || expense.base === base))
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    [base, expenses, month],
  );

  const groupedExpenses = useMemo(() => {
    const groups = new Map<string, Expense[]>();
    for (const expense of monthExpenses) {
      const current = groups.get(expense.dueDate) ?? [];
      current.push(expense);
      groups.set(expense.dueDate, current);
    }
    return Array.from(groups.entries());
  }, [monthExpenses]);

  const total = monthExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const pendingTotal = monthExpenses
    .filter((expense) => expense.status !== "Pago")
    .reduce((sum, expense) => sum + expense.amount, 0);

  function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const values = new FormData(event.currentTarget);
    const draft: ExpenseDraft = {
      title: String(values.get("title") ?? "").trim(),
      base: String(values.get("base") ?? ""),
      dueDate: String(values.get("dueDate") ?? ""),
      amount: Number(values.get("amount")),
    };

    if (!draft.title || !draft.base || !draft.dueDate || !Number.isFinite(draft.amount)) {
      setError("Preencha todos os dados do vencimento.");
      return;
    }

    try {
      onAdd(draft);
      event.currentTarget.reset();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Não foi possível adicionar o vencimento.",
      );
    }
  }

  return (
    <div className="calendar-view">
      <section className="panel calendar-editor">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">CONTROLE FINANCEIRO</span>
            <h2>Adicionar vencimento</h2>
          </div>
          <span className="icon-tile">
            <CalendarPlus aria-hidden="true" size={21} />
          </span>
        </div>
        <form className="expense-form" onSubmit={handleAdd}>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="expense-title">Despesa *</label>
              <input
                id="expense-title"
                maxLength={120}
                name="title"
                placeholder="Ex.: Aluguel, energia, água, internet"
                required
              />
            </div>
            <div className="field">
              <label htmlFor="expense-base">Base *</label>
              <select defaultValue="" id="expense-base" name="base" required>
                <option disabled value="">
                  Selecione a base
                </option>
                {BASES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="expense-date">Data de vencimento *</label>
              <input id="expense-date" name="dueDate" required type="date" />
            </div>
            <div className="field">
              <label htmlFor="expense-amount">Valor (R$) *</label>
              <input
                id="expense-amount"
                min="0.01"
                name="amount"
                placeholder="0,00"
                required
                step="0.01"
                type="number"
              />
            </div>
          </div>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <button className="button-primary" type="submit">
            <CalendarPlus aria-hidden="true" size={17} />
            Adicionar ao calendário
          </button>
        </form>
      </section>

      <section className="calendar-agenda">
        <div className="agenda-toolbar">
          <div>
            <span className="eyebrow">AGENDA DE PAGAMENTOS</span>
            <h2>Vencimentos selecionados</h2>
            <p>As despesas aparecem agrupadas pela data escolhida.</p>
          </div>
          <div className="month-controls">
            <button
              aria-label="Mês anterior"
              className="button-secondary icon-button"
              onClick={() => setMonth((value) => shiftMonth(value, -1))}
              type="button"
            >
              ‹
            </button>
            <label className="month-picker">
              <CalendarDays aria-hidden="true" size={17} />
              <span>{formatMonthLabel(month)}</span>
              <input
                aria-label="Escolher mês"
                onChange={(event) => setMonth(event.currentTarget.value)}
                type="month"
                value={month}
              />
            </label>
            <button
              aria-label="Próximo mês"
              className="button-secondary icon-button"
              onClick={() => setMonth((value) => shiftMonth(value, 1))}
              type="button"
            >
              ›
            </button>
          </div>
        </div>
        <div className="filters calendar-filters">
          <label htmlFor="expense-base-filter">Filtrar base</label>
          <select
            id="expense-base-filter"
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
        </div>
        <div className="agenda-totals">
          <div>
            <span>Total previsto</span>
            <strong>{formatCurrency(total)}</strong>
          </div>
          <div>
            <span>Em aberto</span>
            <strong>{formatCurrency(pendingTotal)}</strong>
          </div>
          <div>
            <span>Contas</span>
            <strong>{monthExpenses.length}</strong>
          </div>
        </div>

        {groupedExpenses.length ? (
          <div className="agenda-days">
            {groupedExpenses.map(([dueDate, dayExpenses]) => (
              <section className="agenda-day-card" key={dueDate}>
                <header className="agenda-day-header">
                  <h3>Vencimentos</h3>
                  <time dateTime={dueDate}>{formatDateHeading(dueDate)}</time>
                </header>
                <ul className="agenda-items">
                  {dayExpenses.map((expense) => (
                    <li className="agenda-item" key={expense.id}>
                      <CalendarDays aria-hidden="true" className="agenda-item-icon" size={21} />
                      <div className="agenda-item-main">
                        <strong>{expense.title}</strong>
                        <div className="agenda-item-tags">
                          <span className="agenda-tag">
                            <MapPin aria-hidden="true" size={13} />
                            {expense.base}
                          </span>
                          <span className="agenda-amount">{formatCurrency(expense.amount)}</span>
                        </div>
                      </div>
                      <span
                        className={`agenda-payment ${
                          expense.status === "Pago" ? "is-paid" : "is-pending"
                        }`}
                      >
                        {expense.status === "Pago" ? (
                          <CheckCircle2 aria-hidden="true" size={15} />
                        ) : (
                          <Clock3 aria-hidden="true" size={15} />
                        )}
                        {expense.status}
                      </span>
                      <div className="agenda-item-actions">
                        <button
                          className="agenda-action"
                          onClick={() => onToggle(expense.id)}
                          type="button"
                        >
                          {expense.status === "Pago" ? "Marcar pendente" : "Marcar pago"}
                        </button>
                        <button
                          aria-label={`Ver histórico de ${expense.title}`}
                          className="agenda-action icon-button"
                          onClick={() => onHistory(expense)}
                          type="button"
                        >
                          <History aria-hidden="true" size={16} />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        ) : (
          <div className="empty-state calendar-empty">
            <CircleDollarSign aria-hidden="true" size={30} />
            <strong>Nenhum vencimento neste mês</strong>
            <span>Adicione uma conta ou escolha outro mês.</span>
          </div>
        )}
      </section>
    </div>
  );
}
