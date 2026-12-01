import { useState } from 'react';
import Modal from './Modal';

const LIMITE_TITULO = 120;

export default function NoteForm({ nota, salvando, onSalvar, onCancelar }) {
  const editando = Boolean(nota);
  const [titulo, setTitulo] = useState(nota?.titulo ?? '');
  const [conteudo, setConteudo] = useState(nota?.conteudo ?? '');
  const [erro, setErro] = useState('');

  function enviar(e) {
    e.preventDefault();

    const tituloLimpo = titulo.trim();
    if (!tituloLimpo) {
      setErro('Informe um título para a anotação.');
      return;
    }

    setErro('');
    onSalvar({ titulo: tituloLimpo, conteudo: conteudo.trim() });
  }

  function aoTeclar(e) {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      e.currentTarget.requestSubmit();
    }
  }

  return (
    <Modal
      titulo={editando ? 'Editar anotação' : 'Nova anotação'}
      onFechar={onCancelar}
      bloqueado={salvando}
    >
      <form className="form-nota" onSubmit={enviar} onKeyDown={aoTeclar} noValidate>
        <label className="campo">
          <span className="campo-rotulo">Título</span>
          <input
            className="entrada"
            type="text"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            placeholder="Ex.: Ideias para o projeto"
            maxLength={LIMITE_TITULO}
            disabled={salvando}
            aria-invalid={Boolean(erro)}
            autoFocus
          />
        </label>

        <label className="campo">
          <span className="campo-rotulo">Conteúdo</span>
          <textarea
            className="entrada"
            value={conteudo}
            onChange={(e) => setConteudo(e.target.value)}
            placeholder="Escreva sua anotação…"
            rows={10}
            disabled={salvando}
          />
        </label>

        {erro && (
          <p className="alerta alerta-erro" role="alert">
            {erro}
          </p>
        )}

        <div className="modal-acoes">
          <span className="form-dica">Ctrl + Enter para salvar</span>
          <button
            type="button"
            className="btn btn-secundario"
            onClick={onCancelar}
            disabled={salvando}
          >
            Cancelar
          </button>
          <button type="submit" className="btn btn-primario" disabled={salvando}>
            {salvando
              ? 'Salvando…'
              : editando
                ? 'Salvar alterações'
                : 'Criar anotação'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
