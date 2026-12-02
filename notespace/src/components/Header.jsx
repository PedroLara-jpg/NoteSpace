import { useState } from 'react';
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

export default function Header({ email, nome, avatarUrl, onSair, saindo }) {
  const [avatarFalhou, setAvatarFalhou] = useState(false);
  const exibirFoto = avatarUrl && !avatarFalhou;
  const identificacao = nome || email;

  return (
    <header className="cabecalho">
      <div className="cabecalho-interno">
        <Marca />

        <div className="usuario">
          {exibirFoto ? (
            <img
              className="avatar"
              src={avatarUrl}
              alt=""
              referrerPolicy="no-referrer"
              onError={() => setAvatarFalhou(true)}
            />
          ) : (
            <span className="avatar" aria-hidden="true">
              {identificacao?.charAt(0)}
            </span>
          )}
          <span className="usuario-email" title={email}>
            {identificacao}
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
