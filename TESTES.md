# Roteiro de testes do NoteSpace

Antes de começar, inicie o backend (`cd notespace/backend && npm run dev`) e o frontend (`cd notespace && npm run dev`).

Marque cada item ao confirmar o resultado esperado.

## 1. Backend no ar

| # | Ação | Resultado esperado | OK |
| --- | --- | --- | --- |
| 1.1 | Abrir http://localhost:3000 | JSON `"API do NoteSpace funcionando!"` | ☐ |
| 1.2 | Abrir http://localhost:3000/api-docs | Swagger UI com as seções Status, Notas e Clima | ☐ |
| 1.3 | Abrir http://localhost:3000/api/notas sem login | `401` "Token de autenticação não fornecido." | ☐ |
| 1.4 | Abrir http://localhost:3000/api/rota-que-nao-existe | `404` "Rota ... não encontrada." | ☐ |

## 2. Login por e-mail

| # | Ação | Resultado esperado | OK |
| --- | --- | --- | --- |
| 2.1 | Clicar em "Criar uma conta" e cadastrar um e-mail novo | Mensagem pedindo a confirmação por e-mail | ☐ |
| 2.2 | Tentar entrar com a senha errada | "E-mail ou senha incorretos." | ☐ |
| 2.3 | Entrar com o e-mail confirmado | Painel "Minhas anotações" com o e-mail no cabeçalho | ☐ |
| 2.4 | Recarregar a página (F5) | Continua logado | ☐ |
| 2.5 | Clicar em "Sair" | Volta para a tela de login | ☐ |

## 3. Login com Google

| # | Ação | Resultado esperado | OK |
| --- | --- | --- | --- |
| 3.1 | Clicar em "Entrar com Google" | Redireciona para a tela de escolha de conta do Google | ☐ |
| 3.2 | Escolher a conta e autorizar | Volta para o NoteSpace já logado, com nome e foto da conta | ☐ |
| 3.3 | Recarregar a página | Continua logado | ☐ |
| 3.4 | Clicar em "Sair" e entrar de novo com Google, mas cancelar na tela do Google | Volta para a tela de login com uma mensagem de erro | ☐ |

## 4. Anotações (CRUD pelo backend)

Com o DevTools aberto na aba **Network**, confirme que as requisições vão para `localhost:3000/api/notas` e levam o cabeçalho `Authorization: Bearer ...`.

| # | Ação | Resultado esperado | OK |
| --- | --- | --- | --- |
| 4.1 | "Nova anotação" com título vazio | Mensagem "Informe um título para a anotação." | ☐ |
| 4.2 | Criar anotação com título e conteúdo | Toast "Anotação criada." e card na lista (`POST` → `201`) | ☐ |
| 4.3 | Criar mais duas anotações | Lista ordenada da mais recente para a mais antiga | ☐ |
| 4.4 | Pesquisar parte de um título | Somente as notas correspondentes (`GET ?busca=`) | ☐ |
| 4.5 | Pesquisar um texto inexistente | "Nenhuma anotação encontrada" + botão "Limpar pesquisa" | ☐ |
| 4.6 | Editar uma anotação | Toast "Anotação atualizada." e "· editada" no card (`PUT` → `200`) | ☐ |
| 4.7 | Excluir uma anotação e confirmar | Toast "Anotação excluída." e card removido (`DELETE` → `204`) | ☐ |
| 4.8 | Parar o backend (Ctrl+C) e recarregar a página | Mensagem "Não foi possível conectar ao servidor..." + "Tentar novamente" | ☐ |

## 5. Isolamento entre usuários

| # | Ação | Resultado esperado | OK |
| --- | --- | --- | --- |
| 5.1 | Entrar com o usuário A e criar uma nota | Nota aparece para A | ☐ |
| 5.2 | Sair e entrar com o usuário B | A nota de A **não** aparece | ☐ |
| 5.3 | No Swagger, com o token de B, chamar `GET /api/notas/{id}` usando o id de uma nota de A | `404` "Anotação não encontrada." | ☐ |
| 5.4 | Com o token de B, chamar `PUT` ou `DELETE` na nota de A | `404`; a nota de A continua intacta | ☐ |

## 6. Clima (Open-Meteo)

| # | Ação | Resultado esperado | OK |
| --- | --- | --- | --- |
| 6.1 | Abrir a aba "Clima" e clicar em "Buscar" com o campo vazio | "Digite o nome de uma cidade." | ☐ |
| 6.2 | Pesquisar "Curitiba" | Temperatura, condição, sensação, umidade, vento, precipitação e previsão de 6 dias | ☐ |
| 6.3 | Comparar com outro site de previsão | Valores coerentes (dados reais) | ☐ |
| 6.4 | Pesquisar "São José" | Uma cidade exibida + sugestões "Não é essa cidade?" | ☐ |
| 6.5 | Clicar em uma sugestão | Clima da cidade escolhida (`GET /api/clima?latitude=&longitude=`) | ☐ |
| 6.6 | Pesquisar "Xqzwvtplk" | "Nenhuma cidade encontrada para ..." | ☐ |
| 6.7 | Clicar em uma cidade em "Recentes" | Carrega o clima dessa cidade | ☐ |
| 6.8 | Voltar para "Anotações" e depois para "Clima" | O último resultado continua na tela | ☐ |

## 7. Swagger com autenticação

| # | Ação | Resultado esperado | OK |
| --- | --- | --- | --- |
| 7.1 | Copiar o token (comando no README, seção Documentação Swagger) e clicar em **Authorize** | Cadeado fechado nos endpoints | ☐ |
| 7.2 | `GET /api/notas` → Try it out → Execute | `200` com as notas do usuário | ☐ |
| 7.3 | `POST /api/notas` com `{ "titulo": "Criada pelo Swagger", "conteudo": "teste" }` | `201`; a nota aparece no frontend após recarregar | ☐ |
| 7.4 | `POST /api/notas` com `{ "titulo": "" }` | `400` "O campo \"titulo\" é obrigatório." | ☐ |
| 7.5 | `GET /api/notas/123` | `400` "O id informado não é um UUID válido." | ☐ |
| 7.6 | `GET /api/clima/buscar` com `cidade=Recife` | `200` com o clima de Recife | ☐ |
| 7.7 | `GET /api/clima` com `latitude=200` | `400` com mensagem de faixa válida | ☐ |
| 7.8 | Clicar em **Logout** no Authorize e repetir 7.2 | `401` | ☐ |

## 8. Segurança

| # | Verificação | Como conferir | OK |
| --- | --- | --- | --- |
| 8.1 | `.env` fora do Git | `git status` não lista `notespace/.env` nem `notespace/backend/.env` | ☐ |
| 8.2 | Sem `service_role` | `git grep -i service_role` não retorna chaves | ☐ |
| 8.3 | RLS ativo | Supabase → Table Editor → `notas` mostra "RLS enabled" | ☐ |
| 8.4 | Banco bloqueia acesso anônimo | Consultar a tabela só com a chave anon retorna `permission denied for table notas` | ☐ |
| 8.5 | CORS restrito | Requisição com `Origin: http://exemplo.com` retorna `403` | ☐ |

Teste de CORS pelo terminal:

```bash
curl -i -H "Origin: http://exemplo.com" http://localhost:3000/
```

## 9. Responsividade

| # | Ação | Resultado esperado | OK |
| --- | --- | --- | --- |
| 9.1 | DevTools → modo dispositivo (ex.: iPhone) | Abas ocupam a largura, cards em uma coluna | ☐ |
| 9.2 | Abrir o formulário de nota no celular | Modal sobe da parte de baixo da tela | ☐ |
| 9.3 | Clima no celular | Detalhes em 2 colunas e previsão em 3 colunas | ☐ |
