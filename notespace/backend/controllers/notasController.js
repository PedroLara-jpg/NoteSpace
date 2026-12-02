const { ErroApi } = require('../middlewares/erros');

const TABELA = 'notas';
const COLUNAS = 'id, titulo, conteudo, created_at, updated_at';
const LIMITE_TITULO = 120;
const LIMITE_CONTEUDO = 20000;
const LIMITE_BUSCA = 100;
const REGEX_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function validarId(id) {
    if (!REGEX_UUID.test(id)) {
        throw new ErroApi(400, 'O id informado não é um UUID válido.');
    }
}

function validarNota(corpo) {
    if (!corpo || typeof corpo !== 'object' || Array.isArray(corpo)) {
        throw new ErroApi(400, 'Envie os dados da anotação em formato JSON.');
    }

    const { titulo, conteudo } = corpo;

    if (typeof titulo !== 'string' || !titulo.trim()) {
        throw new ErroApi(400, 'O campo "titulo" é obrigatório.');
    }

    if (titulo.trim().length > LIMITE_TITULO) {
        throw new ErroApi(400, `O título deve ter no máximo ${LIMITE_TITULO} caracteres.`);
    }

    if (conteudo !== undefined && conteudo !== null && typeof conteudo !== 'string') {
        throw new ErroApi(400, 'O campo "conteudo" deve ser um texto.');
    }

    const conteudoLimpo = (conteudo ?? '').trim();

    if (conteudoLimpo.length > LIMITE_CONTEUDO) {
        throw new ErroApi(400, `O conteúdo deve ter no máximo ${LIMITE_CONTEUDO} caracteres.`);
    }

    return {
        titulo: titulo.trim(),
        conteudo: conteudoLimpo
    };
}

function escaparLike(texto) {
    return texto.replace(/[\\%_]/g, '\\$&');
}

async function listarNotas(req, res) {
    const { busca } = req.query;

    if (busca !== undefined && typeof busca !== 'string') {
        throw new ErroApi(400, 'O parâmetro "busca" deve ser um texto.');
    }

    const termo = (busca ?? '').trim();

    if (termo.length > LIMITE_BUSCA) {
        throw new ErroApi(400, `A busca deve ter no máximo ${LIMITE_BUSCA} caracteres.`);
    }

    let consulta = req.supabase
        .from(TABELA)
        .select(COLUNAS)
        .eq('user_id', req.usuario.id)
        .order('created_at', { ascending: false });

    if (termo) {
        consulta = consulta.ilike('titulo', `%${escaparLike(termo)}%`);
    }

    const { data, error } = await consulta;

    if (error) throw error;

    res.json(data);
}

async function buscarNota(req, res) {
    const { id } = req.params;
    validarId(id);

    const { data, error } = await req.supabase
        .from(TABELA)
        .select(COLUNAS)
        .eq('id', id)
        .eq('user_id', req.usuario.id)
        .maybeSingle();

    if (error) throw error;

    if (!data) {
        throw new ErroApi(404, 'Anotação não encontrada.');
    }

    res.json(data);
}

async function criarNota(req, res) {
    const dados = validarNota(req.body);

    const { data, error } = await req.supabase
        .from(TABELA)
        .insert({ ...dados, user_id: req.usuario.id })
        .select(COLUNAS)
        .single();

    if (error) throw error;

    res.status(201).json(data);
}

async function atualizarNota(req, res) {
    const { id } = req.params;
    validarId(id);

    const dados = validarNota(req.body);

    const { data, error } = await req.supabase
        .from(TABELA)
        .update({ ...dados, updated_at: new Date().toISOString() })
        .eq('id', id)
        .eq('user_id', req.usuario.id)
        .select(COLUNAS)
        .maybeSingle();

    if (error) throw error;

    if (!data) {
        throw new ErroApi(404, 'Anotação não encontrada.');
    }

    res.json(data);
}

async function excluirNota(req, res) {
    const { id } = req.params;
    validarId(id);

    const { data, error } = await req.supabase
        .from(TABELA)
        .delete()
        .eq('id', id)
        .eq('user_id', req.usuario.id)
        .select('id')
        .maybeSingle();

    if (error) throw error;

    if (!data) {
        throw new ErroApi(404, 'Anotação não encontrada.');
    }

    res.status(204).end();
}

module.exports = {
    listarNotas,
    buscarNota,
    criarNota,
    atualizarNota,
    excluirNota
};
