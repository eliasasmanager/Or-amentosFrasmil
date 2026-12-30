import { useEffect, useState } from 'react';
import { supabase } from './services/supabaseClient.js';
import Login from './pages/Login/Login.jsx';
import NewQuote from './pages/NewQuote/NewQuote.jsx';

export default function App() {
  const [session, setSession] = useState(undefined);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) =>
      setSession(s),
    );
    return () => sub.subscription.unsubscribe();
  }, []);

  if (session === undefined) return null; // checando a sessão salva
  return session ? <NewQuote /> : <Login />;
}
