import { IconeBusca, IconeFechar } from './Icones';

export default function SearchBar({ valor, onChange, buscando }) {
  return (
    <div className="busca" role="search">
      <span className="busca-icone">
        <IconeBusca />
      </span>

      <input
        className="entrada"
        type="text"
        value={valor}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Pesquisar pelo título…"
        aria-label="Pesquisar anotações pelo título"
      />

      <span className="busca-acao">
        {buscando ? (
          <span className="spinner spinner-pequeno" aria-label="Pesquisando" />
        ) : (
          valor && (
            <button
              type="button"
              className="btn-icone"
              onClick={() => onChange('')}
              aria-label="Limpar pesquisa"
            >
              <IconeFechar tamanho={16} />
            </button>
          )
        )}
      </span>
    </div>
  );
}
