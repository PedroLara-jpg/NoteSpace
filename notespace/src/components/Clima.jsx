import { useState } from 'react';
import { buscarClimaPorCidade, buscarClimaPorCoordenadas } from '../services/climaService';
import {
  IconeBusca,
  IconeChuva,
  IconeFechar,
  IconeGota,
  IconeLocal,
  IconeLua,
  IconeNeblina,
  IconeNeve,
  IconeNuvem,
  IconeSol,
  IconeSolNuvem,
  IconeTermometro,
  IconeTrovoada,
  IconeVento,
} from './Icones';

const LIMITE_HISTORICO = 5;

const formatoDiaSemana = new Intl.DateTimeFormat('pt-BR', { weekday: 'short' });
const formatoDiaMes = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' });

function IconeCondicao({ codigo, dia = true, tamanho }) {
  if (codigo === 0 || codigo === 1) {
    return dia ? <IconeSol tamanho={tamanho} /> : <IconeLua tamanho={tamanho} />;
  }
  if (codigo === 2) return <IconeSolNuvem tamanho={tamanho} />;
  if (codigo === 3) return <IconeNuvem tamanho={tamanho} />;
  if (codigo === 45 || codigo === 48) return <IconeNeblina tamanho={tamanho} />;
  if ((codigo >= 71 && codigo <= 77) || codigo === 85 || codigo === 86) {
    return <IconeNeve tamanho={tamanho} />;
  }
  if (codigo >= 95) return <IconeTrovoada tamanho={tamanho} />;
  return <IconeChuva tamanho={tamanho} />;
}

function nomeCompleto(local) {
  return [local.nome, local.estado, local.pais].filter(Boolean).join(', ');
}

function rotuloDia(data, indice) {
  if (indice === 0) return 'Hoje';
  if (indice === 1) return 'Amanhã';
  const texto = formatoDiaSemana.format(new Date(`${data}T12:00:00`)).replace('.', '');
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function formatarHorario(horario) {
  const [data, hora = ''] = horario.split('T');
  const [ano, mes, dia] = data.split('-');
  return `${dia}/${mes}/${ano} às ${hora}`;
}

function redondo(valor) {
  return valor === null || valor === undefined ? '–' : Math.round(valor);
}

function lerHistorico(chave) {
  try {
    const lista = JSON.parse(localStorage.getItem(chave) ?? '[]');
    return Array.isArray(lista) ? lista : [];
  } catch {
    return [];
  }
}

export default function Clima({ usuarioId }) {
  const chaveHistorico = `notespace:clima:${usuarioId}`;
  const [cidade, setCidade] = useState('');
  const [erroCampo, setErroCampo] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');
  const [clima, setClima] = useState(null);
  const [historico, setHistorico] = useState(() => lerHistorico(chaveHistorico));

  function registrarNoHistorico(local) {
    const item = {
      nome: local.nome,
      estado: local.estado,
      pais: local.pais,
      latitude: local.latitude,
      longitude: local.longitude,
    };

    setHistorico((anterior) => {
      const semRepetidos = anterior.filter(
        (h) => h.latitude !== item.latitude || h.longitude !== item.longitude
      );
      const novo = [item, ...semRepetidos].slice(0, LIMITE_HISTORICO);
      localStorage.setItem(chaveHistorico, JSON.stringify(novo));
      return novo;
    });
  }

  function limparHistorico() {
    localStorage.removeItem(chaveHistorico);
    setHistorico([]);
  }

  async function executar(consulta) {
    setCarregando(true);
    setErro('');

    try {
      const dados = await consulta();
      setClima(dados);
      registrarNoHistorico(dados.local);
    } catch (e) {
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
  }

  function pesquisar(e) {
    e.preventDefault();
    const nome = cidade.trim();

    if (!nome) {
      setErroCampo('Digite o nome de uma cidade.');
      return;
    }
    if (nome.length < 2) {
      setErroCampo('Digite pelo menos 2 letras.');
      return;
    }

    setErroCampo('');
    executar(() => buscarClimaPorCidade(nome));
  }

  function selecionarLocal(local) {
    executar(async () => {
      const dados = await buscarClimaPorCoordenadas(local.latitude, local.longitude);
      return {
        ...dados,
        local: { ...local, fusoHorario: dados.local.fusoHorario },
        outrasCidades: [],
      };
    });
  }

  return (
    <section className="clima" aria-labelledby="clima-titulo">
      <div className="painel-topo">
        <div>
          <h1 id="clima-titulo" className="painel-titulo">Clima</h1>
          <p className="painel-contagem">Dados em tempo real fornecidos pela Open-Meteo.</p>
        </div>
      </div>

      <form className="clima-form" onSubmit={pesquisar} noValidate>
        <div className="busca">
          <span className="busca-icone">
            <IconeBusca />
          </span>
          <input
            className="entrada"
            type="text"
            value={cidade}
            onChange={(e) => {
              setCidade(e.target.value);
              if (erroCampo) setErroCampo('');
            }}
            placeholder="Pesquisar cidade… Ex.: Curitiba"
            aria-label="Nome da cidade"
            aria-invalid={Boolean(erroCampo)}
            maxLength={100}
            disabled={carregando}
          />
        </div>
        <button type="submit" className="btn btn-primario" disabled={carregando}>
          {carregando ? 'Buscando…' : 'Buscar'}
        </button>
      </form>

      {erroCampo && (
        <p className="alerta alerta-erro" role="alert">
          {erroCampo}
        </p>
      )}

      {historico.length > 0 && (
        <div className="clima-historico">
          <span className="clima-historico-rotulo">Recentes:</span>
          {historico.map((h) => (
            <button
              key={`${h.latitude},${h.longitude}`}
              type="button"
              className="chip"
              onClick={() => selecionarLocal(h)}
              disabled={carregando}
              title={nomeCompleto(h)}
            >
              {h.nome}
              {h.estado ? ` (${h.estado})` : ''}
            </button>
          ))}
          <button
            type="button"
            className="btn-icone"
            onClick={limparHistorico}
            aria-label="Limpar pesquisas recentes"
            title="Limpar recentes"
            disabled={carregando}
          >
            <IconeFechar tamanho={14} />
          </button>
        </div>
      )}

      {erro && (
        <div className="estado-erro" role="alert">
          <p>{erro}</p>
        </div>
      )}

      {!erro && carregando && !clima && (
        <div className="clima-cartao nota-esqueleto" aria-busy="true" aria-label="Carregando clima">
          <span className="esqueleto-linha" style={{ width: '40%', height: 18 }} />
          <span className="esqueleto-linha" style={{ width: '25%', height: 48 }} />
          <span className="esqueleto-linha" />
          <span className="esqueleto-linha" style={{ width: '70%' }} />
        </div>
      )}

      {!erro && !clima && !carregando && (
        <div className="estado-vazio">
          <span className="estado-vazio-icone">
            <IconeSolNuvem tamanho={26} />
          </span>
          <h2>Consulte o clima de qualquer cidade</h2>
          <p>Veja temperatura, umidade, vento e a previsão dos próximos dias.</p>
        </div>
      )}

      {!erro && clima && (
        <div className="clima-resultado" aria-busy={carregando}>
          <article className="clima-cartao">
            <header className="clima-local">
              <IconeLocal tamanho={16} />
              <span>{nomeCompleto(clima.local)}</span>
            </header>

            <div className="clima-principal">
              <span className="clima-icone-grande">
                <IconeCondicao codigo={clima.atual.codigoCondicao} dia={clima.atual.dia} tamanho={56} />
              </span>
              <div>
                <p className="clima-temperatura">
                  {redondo(clima.atual.temperatura)}
                  <span>{clima.unidades.temperatura}</span>
                </p>
                <p className="clima-condicao">{clima.atual.condicao}</p>
              </div>
            </div>

            <dl className="clima-detalhes">
              <div>
                <dt><IconeTermometro tamanho={16} /> Sensação</dt>
                <dd>{redondo(clima.atual.sensacaoTermica)}{clima.unidades.temperatura}</dd>
              </div>
              <div>
                <dt><IconeGota tamanho={16} /> Umidade</dt>
                <dd>{redondo(clima.atual.umidade)}{clima.unidades.umidade}</dd>
              </div>
              <div>
                <dt><IconeVento tamanho={16} /> Vento</dt>
                <dd>{redondo(clima.atual.velocidadeVento)} {clima.unidades.velocidadeVento}</dd>
              </div>
              <div>
                <dt><IconeChuva tamanho={16} /> Precipitação</dt>
                <dd>{clima.atual.precipitacao ?? 0} {clima.unidades.precipitacao}</dd>
              </div>
            </dl>

            <p className="clima-atualizado">
              Atualizado em {formatarHorario(clima.atual.horario)}
              {clima.local.fusoHorario ? ` (${clima.local.fusoHorario})` : ''}
            </p>
          </article>

          <div>
            <h2 className="clima-subtitulo">Próximos dias</h2>
            <ul className="clima-previsao">
              {clima.previsao.map((dia, i) => (
                <li key={dia.data} className="clima-dia" title={dia.condicao}>
                  <span className="clima-dia-nome">{rotuloDia(dia.data, i)}</span>
                  <span className="clima-dia-data">
                    {formatoDiaMes.format(new Date(`${dia.data}T12:00:00`))}
                  </span>
                  <span className="clima-dia-icone">
                    <IconeCondicao codigo={dia.codigoCondicao} tamanho={28} />
                  </span>
                  <span className="clima-dia-temp">
                    <strong>{redondo(dia.temperaturaMaxima)}°</strong>
                    <span>{redondo(dia.temperaturaMinima)}°</span>
                  </span>
                  {dia.probabilidadeChuva !== null && (
                    <span className="clima-dia-chuva">
                      <IconeGota tamanho={12} /> {dia.probabilidadeChuva}%
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {clima.outrasCidades?.length > 0 && (
            <div className="clima-historico">
              <span className="clima-historico-rotulo">Não é essa cidade? Veja também:</span>
              {clima.outrasCidades.map((c) => (
                <button
                  key={`${c.latitude},${c.longitude}`}
                  type="button"
                  className="chip"
                  onClick={() => selecionarLocal(c)}
                  disabled={carregando}
                >
                  {nomeCompleto(c)}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
