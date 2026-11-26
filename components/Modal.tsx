"use client";

import { X } from "lucide-react";
import type { ReactNode } from "react";

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

export function Modal({ title, onClose, children }: ModalProps) {
  return (
    <div className="modal-backdrop">
      <dialog aria-labelledby="modal-title" aria-modal="true" className="modal-card" open>
        <header className="modal-header">
          <h2 id="modal-title">{title}</h2>
          <button aria-label="Fechar" className="icon-button" onClick={onClose} type="button">
            <X aria-hidden="true" size={18} />
          </button>
        </header>
        {children}
      </dialog>
    </div>
  );
}
