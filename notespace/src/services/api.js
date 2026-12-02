import axios from 'axios';
import { supabase } from './supabase';

const URL_API = (import.meta.env.VITE_API_URL ?? 'http://localhost:3000').replace(/\/$/, '');
const CHAVE_AVISO = 'notespace:aviso';
const MENSAGEM_SESSAO_EXPIRADA = 'Sua sessão expirou. Entre novamente.';

export const api = axios.create({
  baseURL: `${URL_API}/api`,
  timeout: 15000,
});

class ErroApi extends Error {
  constructor(mensagem, status = null) {
    super(mensagem);
    this.name = 'ErroApi';
    this.status = status;
  }
}

async function encerrarSessaoExpirada() {
  sessionStorage.setItem(CHAVE_AVISO, MENSAGEM_SESSAO_EXPIRADA);
  await supabase.auth.signOut({ scope: 'local' });
}

export function lerAviso() {
  return sessionStorage.getItem(CHAVE_AVISO);
}

export function limparAviso() {
  sessionStorage.removeItem(CHAVE_AVISO);
}

api.interceptors.request.use(async (config) => {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;

  if (!token) {
    await encerrarSessaoExpirada();
    throw new ErroApi(MENSAGEM_SESSAO_EXPIRADA, 401);
  }

  config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (resposta) => resposta,
  async (erro) => {
    if (erro instanceof ErroApi) throw erro;

    const config = erro.config;
    const status = erro.response?.status ?? null;

    if (status === 401 && config && !config._tentouRenovar) {
      config._tentouRenovar = true;
      const { data, error } = await supabase.auth.refreshSession();

      if (!error && data.session) {
        return api(config);
      }

      await encerrarSessaoExpirada();
      throw new ErroApi(MENSAGEM_SESSAO_EXPIRADA, 401);
    }

    if (status === 401) {
      await encerrarSessaoExpirada();
      throw new ErroApi(MENSAGEM_SESSAO_EXPIRADA, 401);
    }

    const mensagemServidor = erro.response?.data?.mensagem;

    if (mensagemServidor) {
      throw new ErroApi(mensagemServidor, status);
    }

    if (erro.code === 'ECONNABORTED') {
      throw new ErroApi('O servidor demorou demais para responder. Tente novamente.');
    }

    if (!erro.response) {
      throw new ErroApi(
        'Não foi possível conectar ao servidor. Verifique sua conexão ou se o backend está em execução.'
      );
    }

    throw new ErroApi(`Erro inesperado do servidor (código ${status}).`, status);
  }
);
