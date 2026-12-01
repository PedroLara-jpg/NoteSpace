import Modal from './Modal';

export default function ConfirmDialog({
  titulo,
  mensagem,
  textoConfirmar = 'Confirmar',
  textoProcessando = 'Aguarde…',
  processando = false,
  onConfirmar,
  onCancelar,
}) {
  return (
    <Modal
      titulo={titulo}
      onFechar={onCancelar}
      bloqueado={processando}
      pequeno
    >
      <p className="confirmacao-mensagem">{mensagem}</p>

      <div className="modal-acoes">
        <button
          type="button"
          className="btn btn-secundario"
          onClick={onCancelar}
          disabled={processando}
        >
          Cancelar
        </button>
        <button
          type="button"
          className="btn btn-perigo"
          onClick={onConfirmar}
          disabled={processando}
          autoFocus
        >
          {processando ? textoProcessando : textoConfirmar}
        </button>
      </div>
    </Modal>
  );
}
