import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../services/supabase';
import {
  listarNotas,
  criarNota,
  atualizarNota,
  excluirNota,
} from '../services/notesService';
import { useDebounce } from '../hooks/useDebounce';
import Header from './Header';
import SearchBar from './SearchBar';
import NoteCard from './NoteCard';
import NoteForm from './NoteForm';
import ConfirmDialog from './ConfirmDialog';
import Toast from './Toast';
import Clima from './Clima';
import { IconeLogo, IconeMais, IconeSolNuvem } from './Icones';

export default function Dashboard({ usuario }) {
  const [aba, setAba] = useState('notas');
  const [busca, setBusca] = useState('');
  const buscaAplicada = useDebounce(busca, 300);

  const [versaoLista, setVersaoLista] = useState(0);
  const chaveConsulta = `${versaoLista}:${buscaAplicada}`;
  const [resultado, setResultado] = useState({ chave: null, notas: [], erro: '' });
  const carregando = resultado.chave !== chaveConsulta;
  const notas = resultado.notas;
  const erroLista = carregando ? '' : resultado.erro;

  const [formulario, setFormulario] = useState(null);
  const [notaParaExcluir, setNotaParaExcluir] = useState(null);
  const [processando, setProcessando] = useState(false);
  const [saindo, setSaindo] = useState(false);

  const [toast, setToast] = useState(null);
  const mostrarToast = useCallback((tipo, texto) => {
    setToast({ id: Date.now(), tipo, texto });
  }, []);
  const fecharToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    let ativo = true;
    listarNotas(buscaAplicada)
      .then((dados) => {
        if (ativo) setResultado({ chave: chaveConsulta, notas: dados, erro: '' });
      })
      .catch((erro) => {
        if (ativo) {
          setResultado((anterior) => ({ ...anterior, chave: chaveConsulta, erro: erro.message }));
        }
      });

    return () => {
      ativo = false;
    };
  }, [chaveConsulta, buscaAplicada]);

  const recarregarLista = () => setVersaoLista((v) => v + 1);

  async function salvarNota(dados) {
    const nota = formulario?.nota;
    setProcessando(true);

    try {
      if (nota) {
        await atualizarNota(nota.id, dados);
        mostrarToast('sucesso', 'Anotação atualizada.');
      } else {
        await criarNota(dados);
        mostrarToast('sucesso', 'Anotação criada.');
      }
      setFormulario(null);
      recarregarLista();
    } catch (erro) {
      mostrarToast('erro', erro.message);
    } finally {
      setProcessando(false);
    }
  }

  async function confirmarExclusao() {
    setProcessando(true);

    try {
      await excluirNota(notaParaExcluir.id);
      mostrarToast('sucesso', 'Anotação excluída.');
      setNotaParaExcluir(null);
      recarregarLista();
    } catch (erro) {
      mostrarToast('erro', erro.message);
    } finally {
      setProcessando(false);
    }
  }

  async function sair() {
    setSaindo(true);

    try {
      const { error } = await supabase.auth.signOut();

      if (error) {
        mostrarToast('erro', `Não foi possível sair: ${error.message}`);
        setSaindo(false);
      }
    } catch {
      mostrarToast('erro', 'Não foi possível sair. Verifique sua conexão.');
      setSaindo(false);
    }
  }

  const pesquisando = busca.trim() !== '';
  const buscaPendente = busca !== buscaAplicada;

  function textoContagem() {
    if (carregando && !notas.length) return 'Carregando…';
    const n = notas.length;
    if (buscaAplicada.trim()) {
      return n === 1 ? '1 resultado' : `${n} resultados`;
    }
    return n === 1 ? '1 anotação' : `${n} anotações`;
  }

  function renderizarConteudo() {
    if (erroLista) {
      return (
        <div className="estado-erro" role="alert">
          <p>{erroLista}</p>
          <button type="button" className="btn btn-secundario" onClick={recarregarLista}>
            Tentar novamente
          </button>
        </div>
      );
    }

    if (carregando && !notas.length) {
      return (
        <div className="grade-notas" aria-busy="true" aria-label="Carregando anotações">
          {[0, 1, 2].map((i) => (
            <div key={i} className="nota nota-esqueleto">
              <span className="esqueleto-linha" style={{ width: '60%', height: 16 }} />
              <span className="esqueleto-linha" />
              <span className="esqueleto-linha" />
              <span className="esqueleto-linha" style={{ width: '80%' }} />
            </div>
          ))}
        </div>
      );
    }

    if (!notas.length) {
      return pesquisando ? (
        <div className="estado-vazio">
          <h2>Nenhuma anotação encontrada</h2>
          <p>Não há anotações com “{busca.trim()}” no título.</p>
          <button type="button" className="btn btn-secundario" onClick={() => setBusca('')}>
            Limpar pesquisa
          </button>
        </div>
      ) : (
        <div className="estado-vazio">
          <span className="estado-vazio-icone">
            <IconeLogo tamanho={26} />
          </span>
          <h2>Nenhuma anotação ainda</h2>
          <p>Crie sua primeira anotação para começar.</p>
          <button
            type="button"
            className="btn btn-primario"
            onClick={() => setFormulario({ nota: null })}
          >
            <IconeMais tamanho={16} />
            Nova anotação
          </button>
        </div>
      );
    }

    return (
      <div className="grade-notas" aria-busy={carregando}>
        {notas.map((nota) => (
          <NoteCard
            key={nota.id}
            nota={nota}
            onEditar={(n) => setFormulario({ nota: n })}
            onExcluir={setNotaParaExcluir}
          />
        ))}
      </div>
    );
  }

  return (
    <>
      <Header
        email={usuario.email}
        nome={usuario.user_metadata?.full_name ?? usuario.user_metadata?.name}
        avatarUrl={usuario.user_metadata?.avatar_url}
        onSair={sair}
        saindo={saindo}
      />

      <main className="painel">
        <nav className="abas" role="tablist" aria-label="Seções do NoteSpace">
          <button
            type="button"
            role="tab"
            id="aba-notas"
            aria-selected={aba === 'notas'}
            aria-controls="painel-notas"
            className={`aba${aba === 'notas' ? ' aba-ativa' : ''}`}
            onClick={() => setAba('notas')}
          >
            <IconeLogo tamanho={16} />
            Anotações
          </button>
          <button
            type="button"
            role="tab"
            id="aba-clima"
            aria-selected={aba === 'clima'}
            aria-controls="painel-clima"
            className={`aba${aba === 'clima' ? ' aba-ativa' : ''}`}
            onClick={() => setAba('clima')}
          >
            <IconeSolNuvem tamanho={16} />
            Clima
          </button>
        </nav>

        <div
          id="painel-clima"
          role="tabpanel"
          aria-labelledby="aba-clima"
          className="painel-secao"
          hidden={aba !== 'clima'}
        >
          <Clima usuarioId={usuario.id} />
        </div>

        <div
          id="painel-notas"
          role="tabpanel"
          aria-labelledby="aba-notas"
          className="painel-secao"
          hidden={aba !== 'notas'}
        >
          <div className="painel-topo">
            <div>
              <h1 className="painel-titulo">Minhas anotações</h1>
              <p className="painel-contagem">{textoContagem()}</p>
            </div>

            <button
              type="button"
              className="btn btn-primario"
              onClick={() => setFormulario({ nota: null })}
            >
              <IconeMais tamanho={16} />
              Nova anotação
            </button>
          </div>

          <SearchBar
            valor={busca}
            onChange={setBusca}
            buscando={buscaPendente || (carregando && notas.length > 0)}
          />

          {renderizarConteudo()}
        </div>
      </main>

      {formulario && (
        <NoteForm
          nota={formulario.nota}
          salvando={processando}
          onSalvar={salvarNota}
          onCancelar={() => setFormulario(null)}
        />
      )}

      {notaParaExcluir && (
        <ConfirmDialog
          titulo="Excluir anotação?"
          mensagem={`A anotação “${notaParaExcluir.titulo}” será excluída permanentemente. Essa ação não pode ser desfeita.`}
          textoConfirmar="Excluir"
          textoProcessando="Excluindo…"
          processando={processando}
          onConfirmar={confirmarExclusao}
          onCancelar={() => setNotaParaExcluir(null)}
        />
      )}

      <Toast toast={toast} onFechar={fecharToast} />
    </>
  );
}
