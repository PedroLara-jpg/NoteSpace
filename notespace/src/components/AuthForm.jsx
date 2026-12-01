import { useState } from 'react';
import { supabase } from '../services/supabase';
import { Marca } from './Header';

const TRADUCOES = {
  'Invalid login credentials': 'E-mail ou senha incorretos.',
  'Email not confirmed': 'Confirme seu e-mail antes de entrar.',
  'User already registered': 'Este e-mail já está cadastrado.',
};

function traduzir(mensagem) {
  return TRADUCOES[mensagem] ?? mensagem;
}

export default function AuthForm() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [modoCadastro, setModoCadastro] = useState(false);
  const [mensagem, setMensagem] = useState(null); // { tipo, texto }
  const [enviando, setEnviando] = useState(false);

  async function autenticar(e) {
    e.preventDefault();
    setEnviando(true);
    setMensagem(null);

    try {
      if (modoCadastro) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password: senha,
        });

        if (error) {
          setMensagem({ tipo: 'erro', texto: traduzir(error.message) });
        } else if (!data.session) {
          setMensagem({
            tipo: 'sucesso',
            texto: 'Cadastro realizado! Verifique seu e-mail para confirmar a conta.',
          });
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password: senha,
        });

        if (error) {
          setMensagem({ tipo: 'erro', texto: traduzir(error.message) });
        }
      }
    } catch {
      setMensagem({
        tipo: 'erro',
        texto: 'Não foi possível conectar. Verifique sua conexão com a internet.',
      });
    } finally {
      setEnviando(false);
    }
  }

  function alternarModo() {
    setModoCadastro(!modoCadastro);
    setMensagem(null);
  }

  return (
    <main className="auth">
      <div className="auth-cartao">
        <Marca />

        <h1 className="auth-titulo">
          {modoCadastro ? 'Criar conta' : 'Entrar'}
        </h1>
        <p className="auth-subtitulo">
          {modoCadastro
            ? 'Cadastre-se para guardar suas anotações.'
            : 'Acesse suas anotações de qualquer lugar.'}
        </p>

        <form className="auth-form" onSubmit={autenticar}>
          <label className="campo">
            <span className="campo-rotulo">E-mail</span>
            <input
              className="entrada"
              type="email"
              placeholder="voce@exemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </label>

          <label className="campo">
            <span className="campo-rotulo">Senha</span>
            <input
              className="entrada"
              type="password"
              placeholder="Mínimo de 6 caracteres"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              autoComplete={modoCadastro ? 'new-password' : 'current-password'}
              required
              minLength={6}
            />
          </label>

          {mensagem && (
            <p
              className={`alerta alerta-${mensagem.tipo}`}
              role={mensagem.tipo === 'erro' ? 'alert' : 'status'}
            >
              {mensagem.texto}
            </p>
          )}

          <button type="submit" className="btn btn-primario btn-bloco" disabled={enviando}>
            {enviando ? 'Aguarde…' : modoCadastro ? 'Cadastrar' : 'Entrar'}
          </button>
        </form>

        <p className="auth-alternar">
          {modoCadastro ? 'Já tem uma conta?' : 'Ainda não tem conta?'}{' '}
          <button type="button" className="link" onClick={alternarModo}>
            {modoCadastro ? 'Entrar' : 'Criar uma conta'}
          </button>
        </p>
      </div>
    </main>
  );
}
