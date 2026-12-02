const { supabase, criarClienteDoUsuario } = require('../config/supabase');

function responderNaoAutorizado(res, mensagem) {
    return res.status(401).json({
        sucesso: false,
        mensagem
    });
}

async function autenticarUsuario(req, res, next) {
    const authorization = req.headers.authorization || '';
    const correspondencia = authorization.match(/^Bearer\s+(\S+)$/i);

    if (!correspondencia) {
        return responderNaoAutorizado(res, 'Token de autenticação não fornecido.');
    }

    const token = correspondencia[1];

    try {
        const { data, error } = await supabase.auth.getUser(token);

        if (error) {
            const servicoIndisponivel =
                error.name === 'AuthRetryableFetchError' || (error.status && error.status >= 500);

            if (servicoIndisponivel) {
                console.error('Falha ao contatar o Supabase Auth:', error.message);
                return res.status(503).json({
                    sucesso: false,
                    mensagem: 'Serviço de autenticação indisponível. Tente novamente em instantes.'
                });
            }

            return responderNaoAutorizado(res, 'Token inválido ou expirado.');
        }

        if (!data?.user) {
            return responderNaoAutorizado(res, 'Token inválido ou expirado.');
        }

        req.usuario = data.user;
        req.supabase = criarClienteDoUsuario(token);

        return next();
    } catch (error) {
        console.error('Erro na autenticação:', error.message);

        return res.status(500).json({
            sucesso: false,
            mensagem: 'Erro interno na autenticação.'
        });
    }
}

module.exports = autenticarUsuario;
