import { api } from './api';

export async function buscarClimaPorCidade(cidade) {
  const { data } = await api.get('/clima/buscar', { params: { cidade: cidade.trim() } });
  return data;
}

export async function buscarClimaPorCoordenadas(latitude, longitude) {
  const { data } = await api.get('/clima', { params: { latitude, longitude } });
  return data;
}
