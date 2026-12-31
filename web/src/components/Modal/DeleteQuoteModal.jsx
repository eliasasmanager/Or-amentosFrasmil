import { useState } from "react";
import { Trash } from "@phosphor-icons/react";
import Modal, { ModalActions, ModalButton, ModalError } from "./Modal.jsx";
import { deleteQuote } from "../../services/quotes.js";
import { quoteName } from "../../utils/quote.js";

// Confirmação da lixeira: apaga o orçamento de vez (banco, PDFs e planilha)
export default function DeleteQuoteModal({ quote, onClose, onDeleted }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await deleteQuote(quote.id);
      onDeleted();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <Modal
      icon={Trash}
      danger
      title="Apagar orçamento?"
      text={`"${quoteName(quote)}" e os arquivos dele serão apagados. Essa ação não pode ser desfeita.`}
      onClose={() => !busy && onClose()}
    >
      <form onSubmit={handleSubmit}>
        {error && <ModalError role="alert">{error}</ModalError>}
        <ModalActions>
          <ModalButton type="button" $variant="plain" onClick={onClose} disabled={busy}>
            Cancelar
          </ModalButton>
          <ModalButton type="submit" $variant="danger" disabled={busy}>
            {busy ? "Apagando…" : "Apagar"}
          </ModalButton>
        </ModalActions>
      </form>
    </Modal>
  );
}
