import { useEffect, useRef } from "react";
import { Dialog } from "./Modal.styles.js";

export { ModalActions, ModalButton, ModalError, ModalInput } from "./Modal.styles.js";

// Janela do Figma ("Salve seu orçamento"). Usa o <dialog> do navegador: Esc fecha e o foco fica dentro.
// children = o formulário (campos e botões)
export default function Modal({ icon: Icon, danger, title, text, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => ref.current.showModal(), []);

  return (
    <Dialog
      ref={ref}
      $danger={danger}
      aria-labelledby="modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        // Clique no fundo escuro: o alvo é o próprio <dialog>, fora do retângulo do cartão
        const r = ref.current.getBoundingClientRect();
        const outside = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
        if (e.target === ref.current && outside) onClose();
      }}
    >
      <Icon size={28} aria-hidden="true" />
      <h2 id="modal-title">{title}</h2>
      <p>{text}</p>
      {children}
    </Dialog>
  );
}
