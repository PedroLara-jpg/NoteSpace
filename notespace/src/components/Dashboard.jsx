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
import { IconeLogo, IconeMais } from './Icones';

export default function Dashboard({ usuario }) {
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
    const { error } = await supabase.auth.signOut();

    if (error) {
      mostrarToast('erro', `Não foi possível sair: ${error.message}`);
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
      <Header email={usuario.email} onSair={sair} saindo={saindo} />

      <main className="painel">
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
