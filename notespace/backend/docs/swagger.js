const swaggerJsdoc = require('swagger-jsdoc');

const respostaErro = (descricao, exemplo) => ({
    description: descricao,
    content: {
        'application/json': {
            schema: { $ref: '#/components/schemas/Erro' },
            example: { sucesso: false, mensagem: exemplo }
        }
    }
});

const respostasPadrao = {
    401: { $ref: '#/components/responses/NaoAutorizado' },
    500: { $ref: '#/components/responses/ErroInterno' },
    503: { $ref: '#/components/responses/AuthIndisponivel' }
};

const parametroId = {
    name: 'id',
    in: 'path',
    required: true,
    description: 'UUID da anotação.',
    schema: { type: 'string', format: 'uuid' },
    example: '3f1c2a9e-8b7d-4e6f-a1b2-c3d4e5f6a7b8'
};

const definicao = {
    openapi: '3.0.3',
    info: {
        title: 'NoteSpace API',
        version: '1.0.0',
        description: [
            'API REST do **NoteSpace**, um sistema de gerenciamento de anotações pessoais.',
            '',
            '- As anotações ficam no **Supabase (PostgreSQL)** com Row Level Security: cada usuário só acessa as próprias notas.',
            '- O clima é obtido em tempo real da API pública **Open-Meteo**.',
            '- Todas as rotas `/api/*` exigem um **JWT do Supabase Auth** (login por e-mail ou Google).',
            '',
            '**Como testar:** faça login no frontend, copie o `access_token` da sessão',
            '(veja o README) e clique em **Authorize** informando apenas o token.'
        ].join('\n')
    },
    servers: [{ url: '/', description: 'Servidor atual' }],
    tags: [
        { name: 'Status', description: 'Verificação do servidor' },
        { name: 'Notas', description: 'CRUD das anotações do usuário autenticado' },
        { name: 'Clima', description: 'Consulta meteorológica via Open-Meteo' }
    ],
    components: {
        securitySchemes: {
            bearerAuth: {
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT',
                description: 'access_token da sessão do Supabase Auth.'
            }
        },
        schemas: {
            Nota: {
                type: 'object',
                properties: {
                    id: { type: 'string', format: 'uuid', example: '3f1c2a9e-8b7d-4e6f-a1b2-c3d4e5f6a7b8' },
                    titulo: { type: 'string', example: 'Ideias para o projeto' },
                    conteudo: { type: 'string', example: 'Integrar a Open-Meteo e documentar com Swagger.' },
                    created_at: { type: 'string', format: 'date-time', example: '2026-12-02T14:30:00.000Z' },
                    updated_at: { type: 'string', format: 'date-time', example: '2026-12-02T15:10:00.000Z' }
                }
            },
            NotaEntrada: {
                type: 'object',
                required: ['titulo'],
                properties: {
                    titulo: { type: 'string', minLength: 1, maxLength: 120, example: 'Ideias para o projeto' },
                    conteudo: { type: 'string', maxLength: 20000, example: 'Integrar a Open-Meteo e documentar com Swagger.' }
                }
            },
            Cidade: {
                type: 'object',
                properties: {
                    nome: { type: 'string', example: 'Curitiba' },
                    estado: { type: 'string', nullable: true, example: 'Paraná' },
                    pais: { type: 'string', nullable: true, example: 'Brasil' },
                    codigoPais: { type: 'string', nullable: true, example: 'BR' },
                    latitude: { type: 'number', example: -25.42778 },
                    longitude: { type: 'number', example: -49.27306 }
                }
            },
            ClimaAtual: {
                type: 'object',
                properties: {
                    horario: { type: 'string', example: '2026-12-02T14:15' },
                    temperatura: { type: 'number', example: 24.3 },
                    sensacaoTermica: { type: 'number', example: 25.1 },
                    umidade: { type: 'number', example: 62 },
                    precipitacao: { type: 'number', example: 0 },
                    velocidadeVento: { type: 'number', example: 11.5 },
                    direcaoVento: { type: 'number', example: 90 },
                    codigoCondicao: { type: 'integer', example: 2 },
                    condicao: { type: 'string', example: 'Parcialmente nublado' },
                    dia: { type: 'boolean', example: true }
                }
            },
            PrevisaoDia: {
                type: 'object',
                properties: {
                    data: { type: 'string', format: 'date', example: '2026-12-03' },
                    temperaturaMaxima: { type: 'number', example: 27.8 },
                    temperaturaMinima: { type: 'number', example: 16.2 },
                    probabilidadeChuva: { type: 'number', nullable: true, example: 40 },
                    codigoCondicao: { type: 'integer', example: 61 },
                    condicao: { type: 'string', example: 'Chuva fraca' }
                }
            },
            Unidades: {
                type: 'object',
                properties: {
                    temperatura: { type: 'string', example: '°C' },
                    umidade: { type: 'string', example: '%' },
                    precipitacao: { type: 'string', example: 'mm' },
                    velocidadeVento: { type: 'string', example: 'km/h' }
                }
            },
            ClimaCidade: {
                type: 'object',
                properties: {
                    local: {
                        allOf: [
                            { $ref: '#/components/schemas/Cidade' },
                            {
                                type: 'object',
                                properties: { fusoHorario: { type: 'string', example: 'America/Sao_Paulo' } }
                            }
                        ]
                    },
                    atual: { $ref: '#/components/schemas/ClimaAtual' },
                    previsao: { type: 'array', items: { $ref: '#/components/schemas/PrevisaoDia' } },
                    unidades: { $ref: '#/components/schemas/Unidades' },
                    outrasCidades: {
                        type: 'array',
                        description: 'Outras cidades com nome parecido, para o usuário escolher.',
                        items: { $ref: '#/components/schemas/Cidade' }
                    }
                }
            },
            ClimaCoordenadas: {
                type: 'object',
                properties: {
                    local: {
                        type: 'object',
                        properties: {
                            latitude: { type: 'number', example: -25.4375 },
                            longitude: { type: 'number', example: -49.25 },
                            fusoHorario: { type: 'string', example: 'America/Sao_Paulo' }
                        }
                    },
                    atual: { $ref: '#/components/schemas/ClimaAtual' },
                    previsao: { type: 'array', items: { $ref: '#/components/schemas/PrevisaoDia' } },
                    unidades: { $ref: '#/components/schemas/Unidades' }
                }
            },
            Erro: {
                type: 'object',
                properties: {
                    sucesso: { type: 'boolean', example: false },
                    mensagem: { type: 'string', example: 'Descrição do erro.' }
                }
            }
        },
        responses: {
            NaoAutorizado: respostaErro('Token ausente, inválido ou expirado.', 'Token inválido ou expirado.'),
            ErroInterno: respostaErro('Erro inesperado no servidor.', 'Erro interno do servidor.'),
            AuthIndisponivel: respostaErro(
                'Supabase Auth indisponível.',
                'Serviço de autenticação indisponível. Tente novamente em instantes.'
            ),
            NotaNaoEncontrada: respostaErro(
                'A anotação não existe ou pertence a outro usuário.',
                'Anotação não encontrada.'
            ),
            ClimaIndisponivel: respostaErro(
                'Falha ao acessar a Open-Meteo.',
                'Não foi possível acessar o serviço de clima.'
            ),
            ClimaTempoEsgotado: respostaErro(
                'A Open-Meteo não respondeu a tempo.',
                'O serviço de clima demorou demais para responder.'
            )
        }
    },
    security: [{ bearerAuth: [] }],
    paths: {
        '/': {
            get: {
                tags: ['Status'],
                summary: 'Verifica se a API está no ar',
                security: [],
                responses: {
                    200: {
                        description: 'API funcionando.',
                        content: {
                            'application/json': {
                                example: { message: 'API do NoteSpace funcionando!', documentacao: '/api-docs' }
                            }
                        }
                    }
                }
            }
        },
        '/api/notas': {
            get: {
                tags: ['Notas'],
                summary: 'Lista as anotações do usuário',
                description: 'Retorna as anotações do usuário autenticado, da mais recente para a mais antiga.',
                parameters: [
                    {
                        name: 'busca',
                        in: 'query',
                        required: false,
                        description: 'Filtra pelo título (sem diferenciar maiúsculas e minúsculas).',
                        schema: { type: 'string', maxLength: 100 },
                        example: 'projeto'
                    }
                ],
                responses: {
                    200: {
                        description: 'Lista de anotações.',
                        content: {
                            'application/json': {
                                schema: { type: 'array', items: { $ref: '#/components/schemas/Nota' } }
                            }
                        }
                    },
                    400: respostaErro('Parâmetro de busca inválido.', 'A busca deve ter no máximo 100 caracteres.'),
                    ...respostasPadrao
                }
            },
            post: {
                tags: ['Notas'],
                summary: 'Cria uma anotação',
                description: 'O dono da anotação é sempre o usuário do token; o frontend não envia user_id.',
                requestBody: {
                    required: true,
                    content: { 'application/json': { schema: { $ref: '#/components/schemas/NotaEntrada' } } }
                },
                responses: {
                    201: {
                        description: 'Anotação criada.',
                        content: { 'application/json': { schema: { $ref: '#/components/schemas/Nota' } } }
                    },
                    400: respostaErro('Dados inválidos.', 'O campo "titulo" é obrigatório.'),
                    ...respostasPadrao
                }
            }
        },
        '/api/notas/{id}': {
            get: {
                tags: ['Notas'],
                summary: 'Busca uma anotação específica',
                parameters: [parametroId],
                responses: {
                    200: {
                        description: 'Anotação encontrada.',
                        content: { 'application/json': { schema: { $ref: '#/components/schemas/Nota' } } }
                    },
                    400: respostaErro('ID inválido.', 'O id informado não é um UUID válido.'),
                    404: { $ref: '#/components/responses/NotaNaoEncontrada' },
                    ...respostasPadrao
                }
            },
            put: {
                tags: ['Notas'],
                summary: 'Atualiza uma anotação',
                description: 'Substitui título e conteúdo. O campo updated_at é atualizado pelo servidor.',
                parameters: [parametroId],
                requestBody: {
                    required: true,
                    content: { 'application/json': { schema: { $ref: '#/components/schemas/NotaEntrada' } } }
                },
                responses: {
                    200: {
                        description: 'Anotação atualizada.',
                        content: { 'application/json': { schema: { $ref: '#/components/schemas/Nota' } } }
                    },
                    400: respostaErro('ID ou dados inválidos.', 'O campo "titulo" é obrigatório.'),
                    404: { $ref: '#/components/responses/NotaNaoEncontrada' },
                    ...respostasPadrao
                }
            },
            delete: {
                tags: ['Notas'],
                summary: 'Exclui uma anotação',
                parameters: [parametroId],
                responses: {
                    204: { description: 'Anotação excluída.' },
                    400: respostaErro('ID inválido.', 'O id informado não é um UUID válido.'),
                    404: { $ref: '#/components/responses/NotaNaoEncontrada' },
                    ...respostasPadrao
                }
            }
        },
        '/api/clima/buscar': {
            get: {
                tags: ['Clima'],
                summary: 'Consulta o clima pelo nome da cidade',
                description:
                    'Usa a API de geocodificação da Open-Meteo para converter a cidade em coordenadas e, em seguida, consulta o clima atual e a previsão dos próximos dias.',
                parameters: [
                    {
                        name: 'cidade',
                        in: 'query',
                        required: true,
                        description: 'Nome da cidade (2 a 100 caracteres).',
                        schema: { type: 'string', minLength: 2, maxLength: 100 },
                        example: 'Curitiba'
                    }
                ],
                responses: {
                    200: {
                        description: 'Clima da cidade encontrada.',
                        content: { 'application/json': { schema: { $ref: '#/components/schemas/ClimaCidade' } } }
                    },
                    400: respostaErro('Parâmetro inválido.', 'O parâmetro "cidade" é obrigatório.'),
                    404: respostaErro('Cidade não encontrada.', 'Nenhuma cidade encontrada para "Xyzabc".'),
                    502: { $ref: '#/components/responses/ClimaIndisponivel' },
                    504: { $ref: '#/components/responses/ClimaTempoEsgotado' },
                    ...respostasPadrao
                }
            }
        },
        '/api/clima': {
            get: {
                tags: ['Clima'],
                summary: 'Consulta o clima por coordenadas',
                parameters: [
                    {
                        name: 'latitude',
                        in: 'query',
                        required: true,
                        schema: { type: 'number', minimum: -90, maximum: 90 },
                        example: -25.42778
                    },
                    {
                        name: 'longitude',
                        in: 'query',
                        required: true,
                        schema: { type: 'number', minimum: -180, maximum: 180 },
                        example: -49.27306
                    }
                ],
                responses: {
                    200: {
                        description: 'Clima no ponto informado.',
                        content: {
                            'application/json': { schema: { $ref: '#/components/schemas/ClimaCoordenadas' } }
                        }
                    },
                    400: respostaErro(
                        'Coordenadas inválidas.',
                        'O parâmetro "latitude" deve ser um número entre -90 e 90.'
                    ),
                    502: { $ref: '#/components/responses/ClimaIndisponivel' },
                    504: { $ref: '#/components/responses/ClimaTempoEsgotado' },
                    ...respostasPadrao
                }
            }
        }
    }
};

const especificacao = swaggerJsdoc({ definition: definicao, apis: [] });

module.exports = especificacao;
