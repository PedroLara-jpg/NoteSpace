import { useEffect, useId } from 'react';
import { IconeFechar } from './Icones';


export default function Modal({
  titulo,
  children,
  onFechar,
  bloqueado = false,
  pequeno = false,
}) {
  const idTitulo = useId();

  useEffect(() => {
    function aoTeclar(e) {
      if (e.key === 'Escape' && !bloqueado) onFechar();
    }
    document.addEventListener('keydown', aoTeclar);
    return () => document.removeEventListener('keydown', aoTeclar);
  }, [onFechar, bloqueado]);

  // Impede a rolagem da página ao fundo enquanto o modal está aberto.
  useEffect(() => {
    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = overflowAnterior;
    };
  }, []);

  function aoClicarFundo(e) {
    if (e.target === e.currentTarget && !bloqueado) onFechar();
  }

  return (
    <div className="modal-fundo" onMouseDown={aoClicarFundo}>
      <div
        className={`modal${pequeno ? ' modal-pequeno' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={idTitulo}
      >
        <div className="modal-cabecalho">
          <h2 id={idTitulo}>{titulo}</h2>
          <button
            type="button"
            className="btn-icone"
            onClick={onFechar}
            disabled={bloqueado}
            aria-label="Fechar"
          >
            <IconeFechar />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
