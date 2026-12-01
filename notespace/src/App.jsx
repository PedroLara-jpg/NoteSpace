import { useState, useEffect } from 'react';
import { supabase } from './services/supabase';
import AuthForm from './components/AuthForm';
import Dashboard from './components/Dashboard';
import './App.css';

function App() {
  const [session, setSession] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setCarregando(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setCarregando(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (carregando) {
    return (
      <div className="tela-carregando" aria-label="Carregando">
        <span className="spinner" />
      </div>
    );
  }

  if (session) {
    // A key garante um painel "limpo" caso outro usuário entre.
    return <Dashboard key={session.user.id} usuario={session.user} />;
  }

  return <AuthForm />;
}

export default App;
