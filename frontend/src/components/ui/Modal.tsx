import type { ReactNode } from "react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}

export default function Modal({ open, onClose, children }: ModalProps) {
  if (!open) return null;
  return (
    <div role="dialog" aria-modal="true">
      <div onClick={onClose} />
      <div>{children}</div>
    </div>
  );
}
