import { IconeLogo, IconeSair } from './Icones';

export function Marca() {
  return (
    <span className="marca">
      <span className="marca-logo">
        <IconeLogo />
      </span>
      NoteSpace
    </span>
  );
}

export default function Header({ email, onSair, saindo }) {
  return (
    <header className="cabecalho">
      <div className="cabecalho-interno">
        <Marca />

        <div className="usuario">
          <span className="avatar" aria-hidden="true">
            {email?.charAt(0)}
          </span>
          <span className="usuario-email" title={email}>
            {email}
          </span>
          <button
            type="button"
            className="btn btn-fantasma"
            onClick={onSair}
            disabled={saindo}
            aria-label="Sair da conta"
          >
            <IconeSair tamanho={16} />
            <span className="ocultar-mobile">{saindo ? 'Saindo…' : 'Sair'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
