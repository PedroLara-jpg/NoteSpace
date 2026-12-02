const { ErroApi } = require('../middlewares/erros');
const openMeteo = require('../services/openMeteo');

function lerCoordenada(valor, nome, minimo, maximo) {
    if (typeof valor !== 'string' || !valor.trim()) {
        throw new ErroApi(400, `O parâmetro "${nome}" é obrigatório.`);
    }

    const numero = Number(valor);

    if (!Number.isFinite(numero) || numero < minimo || numero > maximo) {
        throw new ErroApi(400, `O parâmetro "${nome}" deve ser um número entre ${minimo} e ${maximo}.`);
    }

    return numero;
}

async function buscarClimaPorCidade(req, res) {
    const { cidade } = req.query;

    if (typeof cidade !== 'string' || !cidade.trim()) {
        throw new ErroApi(400, 'O parâmetro "cidade" é obrigatório.');
    }

    const nome = cidade.trim();

    if (nome.length < 2 || nome.length > 100) {
        throw new ErroApi(400, 'O nome da cidade deve ter entre 2 e 100 caracteres.');
    }

    const cidades = await openMeteo.buscarCidades(nome);

    if (!cidades.length) {
        throw new ErroApi(404, `Nenhuma cidade encontrada para "${nome}".`);
    }

    const [principal, ...outras] = cidades;
    const previsao = await openMeteo.obterPrevisao(principal.latitude, principal.longitude);

    res.json({
        local: { ...principal, fusoHorario: previsao.coordenadas.fusoHorario },
        atual: previsao.atual,
        previsao: previsao.previsao,
        unidades: previsao.unidades,
        outrasCidades: outras
    });
}

async function buscarClimaPorCoordenadas(req, res) {
    const latitude = lerCoordenada(req.query.latitude, 'latitude', -90, 90);
    const longitude = lerCoordenada(req.query.longitude, 'longitude', -180, 180);

    const previsao = await openMeteo.obterPrevisao(latitude, longitude);

    res.json({
        local: previsao.coordenadas,
        atual: previsao.atual,
        previsao: previsao.previsao,
        unidades: previsao.unidades
    });
}

module.exports = { buscarClimaPorCidade, buscarClimaPorCoordenadas };
