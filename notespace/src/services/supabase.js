import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Variáveis VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY não encontradas. ' +
    'Verifique se o arquivo .env está na pasta notespace/ e reinicie o "npm run dev".'
  );
}

function lerErroDaUrl() {
  const consulta = new URLSearchParams(window.location.search);
  const fragmento = new URLSearchParams(window.location.hash.slice(1));
  const erro =
    consulta.get('error_description') ??
    fragmento.get('error_description') ??
    consulta.get('error') ??
    fragmento.get('error');

  if (erro) {
    window.history.replaceState(null, '', window.location.pathname);
  }

  return erro ? erro.replace(/\+/g, ' ') : null;
}

let erroAutenticacaoUrl = lerErroDaUrl();

export function lerErroAutenticacaoUrl() {
  return erroAutenticacaoUrl;
}

export function limparErroAutenticacaoUrl() {
  erroAutenticacaoUrl = null;
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
