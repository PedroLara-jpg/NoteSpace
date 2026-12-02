class ErroApi extends Error {
    constructor(status, mensagem) {
        super(mensagem);
        this.name = 'ErroApi';
        this.status = status;
    }
}

const ERROS_POSTGRES = {
    '42501': { status: 403, mensagem: 'Você não tem permissão para realizar esta operação.' },
    '22P02': { status: 400, mensagem: 'Formato de dado inválido.' },
    '23502': { status: 400, mensagem: 'Campo obrigatório não informado.' },
    '23514': { status: 400, mensagem: 'Dados inválidos.' },
    PGRST116: { status: 404, mensagem: 'Recurso não encontrado.' },
    PGRST301: { status: 401, mensagem: 'Token inválido ou expirado.' }
};

function rotaNaoEncontrada(req, res) {
    res.status(404).json({
        sucesso: false,
        mensagem: `Rota ${req.method} ${req.originalUrl} não encontrada.`
    });
}

function tratarErros(err, req, res, next) {
    if (res.headersSent) {
        return next(err);
    }

    if (err instanceof ErroApi) {
        return res.status(err.status).json({
            sucesso: false,
            mensagem: err.message
        });
    }

    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({
            sucesso: false,
            mensagem: 'O corpo da requisição não é um JSON válido.'
        });
    }

    if (err.type === 'entity.too.large') {
        return res.status(413).json({
            sucesso: false,
            mensagem: 'O corpo da requisição é muito grande.'
        });
    }

    if (err.message === 'Origem não permitida pelo CORS.') {
        return res.status(403).json({
            sucesso: false,
            mensagem: err.message
        });
    }

    const conhecido = err.code && ERROS_POSTGRES[err.code];

    if (conhecido) {
        console.error(`Erro do banco (${err.code}):`, err.message);
        return res.status(conhecido.status).json({
            sucesso: false,
            mensagem: conhecido.mensagem
        });
    }

    console.error('Erro inesperado:', err);

    return res.status(500).json({
        sucesso: false,
        mensagem: 'Erro interno do servidor.'
    });
}

module.exports = { ErroApi, rotaNaoEncontrada, tratarErros };
