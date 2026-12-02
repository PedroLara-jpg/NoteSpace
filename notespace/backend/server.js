require('dotenv').config({ quiet: true });

const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');

const especificacaoSwagger = require('./docs/swagger');
const rotasNotas = require('./routes/notas');
const rotasClima = require('./routes/clima');
const { rotaNaoEncontrada, tratarErros } = require('./middlewares/erros');

const app = express();

const origensPermitidas = (process.env.CORS_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173')
    .split(',')
    .map((origem) => origem.trim())
    .filter(Boolean);

app.disable('x-powered-by');

app.use(cors({
    origin(origem, callback) {
        if (!origem || origensPermitidas.includes(origem)) {
            return callback(null, true);
        }
        return callback(new Error('Origem não permitida pelo CORS.'));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '100kb' }));

app.get('/', (req, res) => {
    res.json({
        message: 'API do NoteSpace funcionando!',
        documentacao: '/api-docs'
    });
});

app.get('/api-docs.json', (req, res) => {
    res.json(especificacaoSwagger);
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(especificacaoSwagger, {
    customSiteTitle: 'NoteSpace API',
    swaggerOptions: {
        persistAuthorization: true
    }
}));

app.use('/api/notas', rotasNotas);
app.use('/api/clima', rotasClima);

app.use(rotaNaoEncontrada);
app.use(tratarErros);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Servidor NoteSpace rodando em http://localhost:${PORT}`);
    console.log(`Documentação Swagger em http://localhost:${PORT}/api-docs`);
});
