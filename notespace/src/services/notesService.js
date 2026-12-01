import { supabase } from './supabase';


function erroAmigavel(error, acao) {
  console.error(`[notesService] Erro ao ${acao}:`, error);

  const mensagem = error?.message ?? '';

  if (/failed to fetch|networkerror|load failed/i.test(mensagem)) {
    return new Error(
      `Não foi possível ${acao}. Verifique sua conexão com a internet.`
    );
  }

  if (error?.code === '42501') {
    return new Error(`Você não tem permissão para ${acao}.`);
  }

  if (/jwt/i.test(mensagem)) {
    return new Error('Sua sessão expirou. Entre novamente.');
  }

  return new Error(`Não foi possível ${acao}. ${mensagem}`.trim());
}


async function obterIdUsuario() {
  const { data, error } = await supabase.auth.getUser();

  if (error || !data?.user) {
    throw error && !/session/i.test(error.message)
      ? erroAmigavel(error, 'identificar o usuário')
      : new Error('Sua sessão expirou. Entre novamente.');
  }

  return data.user.id;
}

function escaparLike(texto) {
  return texto.replace(/[\\%_]/g, '\\$&');
}

export async function listarNotas(termoBusca = '') {
  let consulta = supabase
    .from(TABELA)
    .select(COLUNAS)
    .order('created_at', { ascending: false });

  const termo = termoBusca.trim();
  if (termo) {
    consulta = consulta.ilike('titulo', `%${escaparLike(termo)}%`);
  }

  const { data, error } = await consulta;

  if (error) throw erroAmigavel(error, 'carregar as anotações');
  return data;
}

export async function criarNota({ titulo, conteudo }) {
  const userId = await obterIdUsuario();

  const { data, error } = await supabase
    .from(TABELA)
    .insert({ titulo, conteudo, user_id: userId })
    .select(COLUNAS)
    .single();

  if (error) throw erroAmigavel(error, 'criar a anotação');
  return data;
}

export async function atualizarNota(id, { titulo, conteudo }) {
  const { data, error } = await supabase
    .from(TABELA)
    .update({ titulo, conteudo, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select(COLUNAS);

  if (error) throw erroAmigavel(error, 'salvar as alterações');

  
  if (!data.length) {
    throw new Error(
      'Anotação não encontrada ou você não tem permissão para editá-la.'
    );
  }

  return data[0];
}


export async function excluirNota(id) {
  const { data, error } = await supabase
    .from(TABELA)
    .delete()
    .eq('id', id)
    .select('id');

  if (error) throw erroAmigavel(error, 'excluir a anotação');

  if (!data.length) {
    throw new Error(
      'Anotação não encontrada ou você não tem permissão para excluí-la.'
    );
  }
}
