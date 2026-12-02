const { ErroApi } = require('../middlewares/erros');

const URL_GEOCODIFICACAO = 'https://geocoding-api.open-meteo.com/v1/search';
const URL_PREVISAO = 'https://api.open-meteo.com/v1/forecast';
const TEMPO_LIMITE_MS = 8000;
const DIAS_PREVISAO = 6;

const CONDICOES = {
    0: 'Céu limpo',
    1: 'Predominantemente limpo',
    2: 'Parcialmente nublado',
    3: 'Nublado',
    45: 'Neblina',
    48: 'Neblina com geada',
    51: 'Garoa fraca',
    53: 'Garoa moderada',
    55: 'Garoa intensa',
    56: 'Garoa congelante fraca',
    57: 'Garoa congelante intensa',
    61: 'Chuva fraca',
    63: 'Chuva moderada',
    65: 'Chuva forte',
    66: 'Chuva congelante fraca',
    67: 'Chuva congelante forte',
    71: 'Neve fraca',
    73: 'Neve moderada',
    75: 'Neve forte',
    77: 'Grãos de neve',
    80: 'Pancadas de chuva fracas',
    81: 'Pancadas de chuva moderadas',
    82: 'Pancadas de chuva violentas',
    85: 'Pancadas de neve fracas',
    86: 'Pancadas de neve fortes',
    95: 'Trovoada',
    96: 'Trovoada com granizo fraco',
    99: 'Trovoada com granizo forte'
};

function descreverCondicao(codigo) {
    return CONDICOES[codigo] ?? 'Condição desconhecida';
}

async function requisitarJson(url) {
    let resposta;

    try {
        resposta = await fetch(url, { signal: AbortSignal.timeout(TEMPO_LIMITE_MS) });
    } catch (error) {
        if (error.name === 'TimeoutError') {
            throw new ErroApi(504, 'O serviço de clima demorou demais para responder.');
        }

        console.error('Falha ao acessar a Open-Meteo:', error.message);
        throw new ErroApi(502, 'Não foi possível acessar o serviço de clima.');
    }

    let corpo = null;

    try {
        corpo = await resposta.json();
    } catch {
        corpo = null;
    }

    if (!resposta.ok || !corpo || corpo.error) {
        console.error('Open-Meteo respondeu com erro:', resposta.status, corpo?.reason);
        throw new ErroApi(502, 'O serviço de clima retornou um erro.');
    }

    return corpo;
}

function formatarCidade(resultado) {
    return {
        nome: resultado.name,
        estado: resultado.admin1 ?? null,
        pais: resultado.country ?? null,
        codigoPais: resultado.country_code ?? null,
        latitude: resultado.latitude,
        longitude: resultado.longitude
    };
}

async function buscarCidades(nome, quantidade = 5) {
    const parametros = new URLSearchParams({
        name: nome,
        count: String(quantidade),
        language: 'pt',
        format: 'json'
    });

    const corpo = await requisitarJson(`${URL_GEOCODIFICACAO}?${parametros}`);

    return (corpo.results ?? []).map(formatarCidade);
}

async function obterPrevisao(latitude, longitude) {
    const parametros = new URLSearchParams({
        latitude: String(latitude),
        longitude: String(longitude),
        current: [
            'temperature_2m',
            'apparent_temperature',
            'relative_humidity_2m',
            'precipitation',
            'weather_code',
            'wind_speed_10m',
            'wind_direction_10m',
            'is_day'
        ].join(','),
        daily: [
            'weather_code',
            'temperature_2m_max',
            'temperature_2m_min',
            'precipitation_probability_max'
        ].join(','),
        timezone: 'auto',
        forecast_days: String(DIAS_PREVISAO)
    });

    const corpo = await requisitarJson(`${URL_PREVISAO}?${parametros}`);
    const atual = corpo.current;
    const diario = corpo.daily;

    if (!atual || !diario?.time) {
        throw new ErroApi(502, 'O serviço de clima retornou dados incompletos.');
    }

    return {
        coordenadas: {
            latitude: corpo.latitude,
            longitude: corpo.longitude,
            fusoHorario: corpo.timezone
        },
        atual: {
            horario: atual.time,
            temperatura: atual.temperature_2m,
            sensacaoTermica: atual.apparent_temperature,
            umidade: atual.relative_humidity_2m,
            precipitacao: atual.precipitation,
            velocidadeVento: atual.wind_speed_10m,
            direcaoVento: atual.wind_direction_10m,
            codigoCondicao: atual.weather_code,
            condicao: descreverCondicao(atual.weather_code),
            dia: atual.is_day === 1
        },
        previsao: diario.time.map((data, i) => ({
            data,
            temperaturaMaxima: diario.temperature_2m_max[i],
            temperaturaMinima: diario.temperature_2m_min[i],
            probabilidadeChuva: diario.precipitation_probability_max?.[i] ?? null,
            codigoCondicao: diario.weather_code[i],
            condicao: descreverCondicao(diario.weather_code[i])
        })),
        unidades: {
            temperatura: corpo.current_units?.temperature_2m ?? '°C',
            umidade: corpo.current_units?.relative_humidity_2m ?? '%',
            precipitacao: corpo.current_units?.precipitation ?? 'mm',
            velocidadeVento: corpo.current_units?.wind_speed_10m ?? 'km/h'
        }
    };
}

module.exports = { buscarCidades, obterPrevisao, descreverCondicao };
