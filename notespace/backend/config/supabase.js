const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error(
        'Variáveis SUPABASE_URL e SUPABASE_ANON_KEY não encontradas. Verifique o arquivo backend/.env.'
    );
}

const opcoesAuth = {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false
};

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: opcoesAuth
});

function criarClienteDoUsuario(token) {
    return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        auth: opcoesAuth,
        global: {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    });
}

module.exports = { supabase, criarClienteDoUsuario };
