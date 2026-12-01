import { IconeEditar, IconeLixeira } from './Icones';

const formatoData = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export default function NoteCard({ nota, onEditar, onExcluir }) {
  const criadaEm = new Date(nota.created_at);
  const atualizadaEm = nota.updated_at ? new Date(nota.updated_at) : null;
  const foiEditada = atualizadaEm && atualizadaEm - criadaEm > 1000;

  return (
    <article className="nota">
      <h3 className="nota-titulo">{nota.titulo}</h3>

      <p className="nota-conteudo">
        {nota.conteudo || <span className="nota-sem-conteudo">Sem conteúdo</span>}
      </p>

      <footer className="nota-rodape">
        <span
          className="nota-data"
          title={foiEditada ? `Editada em ${formatoData.format(atualizadaEm)}` : undefined}
        >
          <time dateTime={nota.created_at}>{formatoData.format(criadaEm)}</time>
          {foiEditada && ' · editada'}
        </span>

        <div className="nota-acoes">
          <button
            type="button"
            className="btn-icone"
            onClick={() => onEditar(nota)}
            aria-label={`Editar anotação "${nota.titulo}"`}
            title="Editar"
          >
            <IconeEditar tamanho={16} />
          </button>
          <button
            type="button"
            className="btn-icone btn-icone-perigo"
            onClick={() => onExcluir(nota)}
            aria-label={`Excluir anotação "${nota.titulo}"`}
            title="Excluir"
          >
            <IconeLixeira tamanho={16} />
          </button>
        </div>
      </footer>
    </article>
  );
}
