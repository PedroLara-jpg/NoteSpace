import { api } from './api';

export async function listarNotas(termoBusca = '') {
  const termo = termoBusca.trim();
  const { data } = await api.get('/notas', {
    params: termo ? { busca: termo } : undefined,
  });
  return data;
}

export async function buscarNota(id) {
  const { data } = await api.get(`/notas/${id}`);
  return data;
}

export async function criarNota({ titulo, conteudo }) {
  const { data } = await api.post('/notas', { titulo, conteudo });
  return data;
}

export async function atualizarNota(id, { titulo, conteudo }) {
  const { data } = await api.put(`/notas/${id}`, { titulo, conteudo });
  return data;
}

export async function excluirNota(id) {
  await api.delete(`/notas/${id}`);
}
