# NoteSpace

Sistema web de gerenciamento de anotações pessoais, com frontend em React, backend próprio em Express, banco de dados e autenticação no Supabase, login com Google, consulta de clima em tempo real pela API Open-Meteo e documentação interativa com Swagger.

## Funcionalidades

- Cadastro e login com e-mail e senha.
- Login com Google (OAuth 2.0 via Supabase Auth).
- Criar, listar, pesquisar por título, editar e excluir anotações.
- Cada usuário vê e altera apenas as próprias anotações (JWT validado no backend + Row Level Security no banco).
- Seção **Clima**: busca de cidade, temperatura atual, sensação térmica, umidade, vento, precipitação, condição do tempo e previsão para os próximos 6 dias.
- Histórico das últimas cidades consultadas.
- API REST própria documentada com Swagger em `/api-docs`.
- Interface responsiva com estados de carregamento, mensagens de sucesso e erro e tema claro/escuro automático.

## Requisitos da disciplina

| Requisito | Onde está |
| --- | --- |
| Sistema web com frontend e backend | `notespace/` (React + Vite) e `notespace/backend/` (Node.js + Express) |
| Login com Google | Botão "Entrar com Google" em `notespace/src/components/AuthForm.jsx` |
| Dados provenientes de outra API | `notespace/backend/services/openMeteo.js` (Open-Meteo) |
| Documentação da API com Swagger | `http://localhost:3000/api-docs` (`notespace/backend/docs/swagger.js`) |

## Tecnologias

| Camada | Tecnologias |
| --- | --- |
| Frontend | React 19, Vite, JavaScript, CSS, Axios, `@supabase/supabase-js` |
| Backend | Node.js 18+ (testado no 24), Express 5, CORS, dotenv, `@supabase/supabase-js` |
| Banco e autenticação | Supabase, PostgreSQL, Supabase Auth, Google OAuth, Row Level Security |
| API externa | Open-Meteo (Geocoding API + Forecast API), gratuita e sem chave |
| Documentação | OpenAPI 3, swagger-jsdoc, swagger-ui-express |

## Arquitetura

```text
┌──────────────────────────┐   1. login (e-mail ou Google)   ┌────────────────────┐
│  Frontend React (Vite)   │ ──────────────────────────────▶ │   Supabase Auth    │
│  http://localhost:5173   │ ◀────────── JWT (sessão) ────── │  (+ Google OAuth)  │
└────────────┬─────────────┘                                 └────────────────────┘
             │ 2. Axios envia "Authorization: Bearer <JWT>"           ▲
             ▼                                                        │ 3. valida o token
┌──────────────────────────┐                                          │
│   Backend Express        │ ─────────────────────────────────────────┘
│   http://localhost:3000  │
│                          │ 4. consulta com o JWT do usuário  ┌────────────────────┐
│  /api/notas  ────────────┼─────────────────────────────────▶ │ PostgreSQL + RLS   │
│                          │                                   │ (tabela notas)     │
│  /api/clima  ────────────┼──────────┐                        └────────────────────┘
│                          │          │ 5. HTTP                ┌────────────────────┐
│  /api-docs (Swagger UI)  │          └──────────────────────▶ │ Open-Meteo         │
└──────────────────────────┘                                   │ geocoding/forecast │
                                                               └────────────────────┘
```

1. O usuário entra pelo Supabase Auth. O frontend recebe uma sessão com um `access_token` (JWT).
2. Toda requisição do frontend ao backend passa pelo interceptor do Axios (`src/services/api.js`), que adiciona o token automaticamente.
3. O middleware `backend/middlewares/auth.js` valida o token com `supabase.auth.getUser(token)`. Token ausente ou inválido gera `401`.
4. O backend consulta o banco usando um cliente Supabase criado **com o JWT do próprio usuário**. Assim o PostgreSQL executa a consulta como o papel `authenticated`, e as políticas RLS (`auth.uid() = user_id`) continuam valendo. O `user_id` é sempre o do token, nunca um valor enviado pelo frontend, e as consultas também filtram por `user_id` como segunda camada de proteção.
5. Para o clima, o backend converte o nome da cidade em coordenadas (Geocoding API) e consulta a Forecast API da Open-Meteo.

> A chave `service_role` **não** é utilizada em nenhum lugar. Backend e frontend usam apenas a chave pública `anon`.

## Estrutura de pastas

```text
SupaBasePJ/
├── README.md
├── TESTES.md                    roteiro de testes para a apresentação
└── notespace/
    ├── .env.example             variáveis do frontend
    ├── index.html
    ├── package.json
    ├── src/
    │   ├── App.jsx              controle de sessão
    │   ├── components/
    │   │   ├── AuthForm.jsx     login por e-mail e Google
    │   │   ├── Dashboard.jsx    abas Anotações / Clima
    │   │   ├── Clima.jsx        seção de clima
    │   │   └── ...              NoteCard, NoteForm, Modal, Toast etc.
    │   ├── hooks/useDebounce.js
    │   └── services/
    │       ├── supabase.js      cliente Supabase (somente autenticação)
    │       ├── api.js           Axios + interceptores (JWT, sessão expirada, erros)
    │       ├── notesService.js  chamadas a /api/notas
    │       └── climaService.js  chamadas a /api/clima
    └── backend/
        ├── .env.example         variáveis do backend
        ├── server.js            Express, CORS, rotas, Swagger
        ├── config/supabase.js   clientes Supabase
        ├── middlewares/
        │   ├── auth.js          validação do JWT
        │   └── erros.js         404 e tratamento central de erros
        ├── routes/              notas.js, clima.js
        ├── controllers/         notasController.js, climaController.js
        ├── services/openMeteo.js
        └── docs/swagger.js      especificação OpenAPI
```

## Instalação e execução

Pré-requisitos: Node.js 18 ou superior e um projeto no Supabase.

### 1. Clonar e instalar dependências

```bash
git clone https://github.com/PedroLara-jpg/NoteSpace.git
cd NoteSpace/notespace
npm install
cd backend
npm install
```

### 2. Variáveis de ambiente

Os valores ficam em **Supabase → Project Settings → API** (Project URL e chave `anon public`).

`notespace/.env` (copie de `notespace/.env.example`):

```env
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_ANON_KEY=SUA_CHAVE_ANON_PUBLICA
VITE_API_URL=http://localhost:3000
```

`notespace/backend/.env` (copie de `notespace/backend/.env.example`):

```env
PORT=3000
SUPABASE_URL=https://SEU-PROJETO.supabase.co
SUPABASE_ANON_KEY=SUA_CHAVE_ANON_PUBLICA
CORS_ORIGIN=http://localhost:5173,http://127.0.0.1:5173
```

Os arquivos `.env` estão no `.gitignore` e nunca devem ser enviados ao GitHub.

### 3. Iniciar (dois terminais)

Terminal 1, backend:

```bash
cd notespace/backend
npm run dev
```

Terminal 2, frontend:

```bash
cd notespace
npm run dev
```

| Serviço | Endereço |
| --- | --- |
| Aplicação | http://localhost:5173 |
| API | http://localhost:3000 |
| Swagger | http://localhost:3000/api-docs |
| Especificação OpenAPI (JSON) | http://localhost:3000/api-docs.json |

## Banco de dados

O projeto usa a tabela `public.notas` com RLS habilitado. O SQL abaixo serve **apenas para criar a estrutura em um projeto Supabase novo** (no projeto atual ela já existe):

```sql
create table public.notas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  titulo text not null,
  conteudo text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.notas enable row level security;

create policy "Usuário vê as próprias notas" on public.notas
  for select to authenticated using (auth.uid() = user_id);

create policy "Usuário cria notas para si" on public.notas
  for insert to authenticated with check (auth.uid() = user_id);

create policy "Usuário atualiza as próprias notas" on public.notas
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Usuário exclui as próprias notas" on public.notas
  for delete to authenticated using (auth.uid() = user_id);

grant select, insert, update, delete on table public.notas to authenticated;
```

O papel `anon` não recebe nenhuma permissão na tabela. Por isso uma consulta sem JWT de usuário retorna `permission denied for table notas`, que é o comportamento esperado.

## Login com Google: configuração manual

Essas etapas são feitas nos painéis do Google e do Supabase. Nenhuma credencial fica no código.

### No Google Cloud Console (https://console.cloud.google.com)

1. Crie (ou selecione) um projeto.
2. Acesse **APIs e serviços → Tela de consentimento OAuth** (ou **Google Auth Platform**) e configure:
   - Tipo de usuário: **Externo**.
   - Nome do app (ex.: NoteSpace), e-mail de suporte e e-mail do desenvolvedor.
   - Enquanto o app estiver em modo **Teste**, adicione em **Usuários de teste** as contas Google que vão entrar no sistema.
3. Acesse **APIs e serviços → Credenciais → Criar credenciais → ID do cliente OAuth**:
   - Tipo de aplicativo: **Aplicativo da Web**.
   - **Origens JavaScript autorizadas**: `http://localhost:5173`
   - **URIs de redirecionamento autorizados**: `https://SEU-PROJETO.supabase.co/auth/v1/callback`
     (o endereço exato aparece no Supabase, na tela do provedor Google, como *Callback URL*).
4. Copie o **ID do cliente** e a **Chave secreta do cliente**.

### No painel do Supabase

1. **Authentication → Sign In / Providers → Google**: ative o provedor, cole o Client ID e o Client Secret e salve.
2. **Authentication → URL Configuration**:
   - **Site URL**: `http://localhost:5173`
   - **Redirect URLs**: adicione `http://localhost:5173` e `http://localhost:5173/**`

### Como funciona no código

- `AuthForm.jsx` chama `supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin } })`.
- O navegador vai para o Google, depois para o Supabase e volta para `http://localhost:5173`.
- O `supabase-js` lê a sessão da URL automaticamente, e o `onAuthStateChange` do `App.jsx` exibe o painel.
- Erros devolvidos na URL (por exemplo, login cancelado) são exibidos na tela de login.
- O logout usa `supabase.auth.signOut()` e vale para os dois tipos de login.
- Os dois métodos coexistem: o mesmo e-mail pode entrar por senha ou pelo Google.

## API REST

Todas as rotas `/api/*` exigem o cabeçalho `Authorization: Bearer <access_token>`.

| Método | Endpoint | Descrição | Sucesso |
| --- | --- | --- | --- |
| GET | `/` | Status da API (pública) | 200 |
| GET | `/api/notas?busca=` | Lista as anotações do usuário (filtro opcional por título) | 200 |
| GET | `/api/notas/:id` | Busca uma anotação | 200 |
| POST | `/api/notas` | Cria anotação `{ titulo, conteudo }` | 201 |
| PUT | `/api/notas/:id` | Atualiza anotação `{ titulo, conteudo }` e o `updated_at` | 200 |
| DELETE | `/api/notas/:id` | Exclui anotação | 204 |
| GET | `/api/clima/buscar?cidade=` | Clima pelo nome da cidade | 200 |
| GET | `/api/clima?latitude=&longitude=` | Clima por coordenadas | 200 |

Códigos de erro: `400` dados inválidos, `401` token ausente/inválido/expirado, `403` sem permissão ou origem bloqueada pelo CORS, `404` não encontrado, `413` corpo muito grande, `502`/`504` falha ou demora da Open-Meteo, `503` Supabase Auth indisponível, `500` erro interno. Todos os erros seguem o formato:

```json
{ "sucesso": false, "mensagem": "Descrição do erro." }
```

Validações das anotações: `titulo` obrigatório (texto, até 120 caracteres), `conteudo` opcional (texto, até 20.000 caracteres) e `id` precisa ser um UUID válido.

## Documentação Swagger

Acesse http://localhost:3000/api-docs. Para testar as rotas protegidas:

1. Faça login no NoteSpace (http://localhost:5173).
2. Abra o console do navegador (F12 → Console) e execute:

   ```js
   JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => k.endsWith('-auth-token')))).access_token
   ```

3. Copie o token (sem aspas), clique em **Authorize** no Swagger, cole e confirme.
4. Use **Try it out** em qualquer endpoint.

O token expira em cerca de 1 hora. Depois disso, repita os passos.

## Integração com a Open-Meteo

- **Geocoding API** (`https://geocoding-api.open-meteo.com/v1/search`): converte o nome digitado em latitude e longitude e devolve até 5 cidades parecidas. A primeira é exibida e as outras aparecem como sugestões ("Não é essa cidade?").
- **Forecast API** (`https://api.open-meteo.com/v1/forecast`): retorna os dados atuais (`temperature_2m`, `apparent_temperature`, `relative_humidity_2m`, `precipitation`, `weather_code`, `wind_speed_10m`, `wind_direction_10m`, `is_day`) e a previsão diária de 6 dias (máxima, mínima, probabilidade de chuva e condição), no fuso horário da cidade.
- Os códigos meteorológicos WMO (`weather_code`) são traduzidos para português no backend.
- As chamadas têm tempo limite de 8 segundos. Cidade não encontrada gera `404`, e falhas da API externa geram `502` ou `504`.
- As últimas 5 cidades consultadas ficam salvas no navegador (`localStorage`) para acesso rápido.

## Segurança

- `.env` ignorado pelo Git; somente arquivos `.env.example` (sem valores reais) são versionados.
- Apenas a chave pública `anon` é usada. Nenhuma chave `service_role` existe no projeto.
- JWT validado no backend em todas as rotas `/api/*`.
- RLS habilitado; o banco isola os usuários mesmo que o backend tivesse uma falha.
- `user_id` definido pelo servidor a partir do token.
- CORS restrito às origens de `CORS_ORIGIN`.
- Validação de tipos, tamanhos e formato de UUID; limite de 100 kB no corpo das requisições.
- Mensagens de erro genéricas para o cliente; detalhes técnicos só no log do servidor.
- Sessão expirada: o frontend tenta renovar o token uma vez e, se não conseguir, encerra a sessão e avisa o usuário.

## Testes

O roteiro completo para demonstrar os requisitos está em [TESTES.md](TESTES.md).
