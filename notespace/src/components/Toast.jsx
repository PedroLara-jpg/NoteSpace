import { useEffect } from 'react';
import { IconeFechar } from './Icones';

const DURACAO = { sucesso: 3500, erro: 6000 };

export default function Toast({ toast, onFechar }) {
  useEffect(() => {
    if (!toast) return;
    const temporizador = setTimeout(onFechar, DURACAO[toast.tipo] ?? 4000);
    return () => clearTimeout(temporizador);
  }, [toast, onFechar]);

  return (
    <div className="toasts" aria-live="polite">
      {toast && (
        <div
          key={toast.id}
          className={`toast toast-${toast.tipo}`}
          role={toast.tipo === 'erro' ? 'alert' : 'status'}
        >
          <span className="toast-ponto" aria-hidden="true" />
          <span className="toast-texto">{toast.texto}</span>
          <button
            type="button"
            className="btn-icone"
            onClick={onFechar}
            aria-label="Fechar mensagem"
          >
            <IconeFechar tamanho={16} />
          </button>
        </div>
      )}
    </div>
  );
}
