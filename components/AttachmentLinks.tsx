"use client";

import { Download, FileText } from "lucide-react";
import type { AttachmentRef } from "@/lib/facilities";

interface AttachmentLinksProps {
  attachments: AttachmentRef[];
  onDownload: (id: string) => void;
}

export function AttachmentLinks({ attachments, onDownload }: AttachmentLinksProps) {
  if (attachments.length === 0) {
    return <p className="muted-copy">Nenhum arquivo anexado.</p>;
  }

  return (
    <ul className="attachment-list">
      {attachments.map((attachment) => (
        <li key={attachment.id}>
          <FileText aria-hidden="true" size={17} />
          <span>{attachment.name}</span>
          <button
            aria-label={`Baixar ${attachment.name}`}
            className="icon-button"
            onClick={() => onDownload(attachment.id)}
            type="button"
          >
            <Download aria-hidden="true" size={16} />
          </button>
        </li>
      ))}
    </ul>
  );
}
