import { useState } from "react";

import { Button, Modal, Textarea } from "@/components/ui";
import type { DownloadRequest } from "@/types/api";

interface RejectModalProps {
  request: DownloadRequest | null;
  loading: boolean;
  onConfirm: (comment: string) => void;
  onClose: () => void;
}

export function RejectModal({ request, loading, onConfirm, onClose }: RejectModalProps) {
  if (!request) return null;
  return <RejectForm key={request.id} request={request} loading={loading} onConfirm={onConfirm} onClose={onClose} />;
}

function RejectForm({ request, loading, onConfirm, onClose }: RejectModalProps & { request: DownloadRequest }) {
  const [comment, setComment] = useState("");
  const tooLong = comment.length > 1000;

  return (
    <Modal
      open
      size="sm"
      onClose={onClose}
      closeDisabled={loading}
      title="So'rovni rad etish"
      description={
        <>
          <strong>{request.user.username}</strong> → {request.publication_title}
        </>
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Bekor qilish
          </Button>
          <Button variant="danger" loading={loading} disabled={tooLong} onClick={() => onConfirm(comment.trim())}>
            Rad etish
          </Button>
        </>
      }
    >
      <Textarea
        label="Sababi (ixtiyoriy)"
        hint="Foydalanuvchi bu izohni ko'radi"
        rows={4}
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        error={tooLong ? "Izoh 1000 belgidan oshmasin" : undefined}
      />
    </Modal>
  );
}
