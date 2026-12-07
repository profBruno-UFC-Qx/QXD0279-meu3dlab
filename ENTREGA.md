# :package: Entrega Final

## :computer: Como executar o projeto

**Pré-requisitos:** Docker com Docker Compose v2 e as portas 3000 e 5173 livres

Na raiz do repositório:

```sh
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
docker compose up --build
```

Os valores padrão dos arquivos `.env` já funcionam.

O Compose sobe o banco, cria as tabelas, cadastra os dados de teste e inicia o backend e o frontend. A primeira execução demora mais, porque baixa as imagens e as dependências.

| Serviço | Endereço |
| --- | --- |
| Aplicação | http://localhost:5173 |
| API | http://localhost:3000 |
| Documentação da API (Swagger) | http://localhost:3000/docs |

Se a porta 3000 ou a 5173 estiver ocupada, pare o programa que a usa e rode o comando de novo.

Para parar, use `docker compose down`. Para apagar também os dados do banco, use `docker compose down -v`.

## :key: Credenciais de acesso para teste

O Docker Compose já cria estas contas. O login é feito com o e-mail.

| Papel | E-mail | Senha |
| --- | --- | --- |
| Usuário comum | `user@meu3dlab.test` | `user` |
| Administrador | `admin@meu3dlab.test` | `admin` |

O usuário não logado não precisa de credenciais: ele acessa a página inicial, a lista e os detalhes das impressoras. Também é possível criar uma conta de usuário comum em `/register`.

## :robot: Uso de ferramentas de Inteligência Artificial

Sim. Usei o **Claude**, principalmente para ele poder escrever códigos boiler plate, principalmente dtos e os docs.
Utilizei também para tirar algumas dúvidas pontuais de como escrever alguma função do SQL, mas no TypeORM

## :construction: Maiores dificuldades encontradas

**Frontend:** foi a parte mais difícil. Eu nunca tinha usado Vuejs, Pinia, Vue Router e Quasar, então precisei ler a toda a documentação e entender como usar cada um deles.

**Backend:** não tive muita dificuldade. Comecei a aprender desenvolvimento backend com Node e Express, o que me fez avançar bem mais rápido nessa parte. Refiz os padrões que eu já tinha usado com NestJS em um projeto da Avante Tech JR, inclusive os de autenticação e autorização. O principal foi decidir a arquitetura do banco para que não houvesse nenhum problema

## :warning: Limitações conhecidas

- Não há envio de arquivos 3D nem pagamento pela plataforma. 
- Depois que o pedido é aceito, o dono e o cliente combinam isso pelo WhatsApp. Criar uma infraestrutura de mensagens é bem complicado e sai do escopo do projeto
- O usuário não consegue editar seus dados, trocar a senha ou excluir a conta.
- O administrador consulta os usuários e as impressoras deles, mas não edita nem remove usuários.
- A sessão expira em 1 dia, sem renovação automática. Depois disso, é preciso entrar de novo.
- A escolha manual entre tema claro e escuro se perde ao recarregar a página.

## :desktop_computer: Tecnologias e frameworks utilizados

**Frontend:**

- Vue 3 (Composition API) e TypeScript
- Vite
- Quasar 2 (componentes de interface)
- Pinia (estado global)
- Vue Router (rotas e controle de acesso)
- vue-i18n (português e inglês)
- Fetch API (requisições HTTP)
- oxlint, ESLint e Prettier

**Backend:**

- Node.js, Express 5 e TypeScript
- PostgreSQL 17 (Docker) e TypeORM, com migrations
- Zod (validação)
- jsonwebtoken (autenticação JWT) e bcryptjs (hash de senhas)
- zod-to-openapi e Swagger UI (documentação da API)
- Pino (logs)
- Test runner do Node.js e Supertest (testes)
- ESLint e Prettier

**Infraestrutura:**

- Docker e Docker Compose

## :shipit: Operações implementadas para cada entidade da aplicação

| Entidade | Criação | Leitura | Atualização | Remoção |
| --- | --- | --- | --- | --- |
| Impressora | X | X | X | X |
| Impressão | X | X | X | X |
| Usuário (comum e admin) | X | X |  |  |

- **Impressora:** só o dono edita e remove. A remoção é lógica: a impressora some das listas, mas o histórico de impressões continua.
- **Impressão:** a atualização é a mudança de status, feita pelo dono da impressora ou pelo cliente, conforme o status atual. O cliente só remove um pedido pendente.
- **Usuário:** a criação é o cadastro, sempre como usuário comum. A conta de administrador é criada pelo seed. Só o administrador lista os usuários.

## :neckbeard: Rotas da API REST utilizadas

| Método HTTP | URL | Acesso | Descrição |
| --- | --- | --- | --- |
| POST | /auth/register | Público | Cria uma conta |
| POST | /auth/login | Público | Faz login e devolve o token JWT |
| GET | /auth/me | Logado | Dados do usuário logado |
| GET | /printers | Público | Lista impressoras (paginação, busca, filtro e ordenação) |
| GET | /printers/:id | Público | Detalhes de uma impressora |
| GET | /me/printers | Logado | Impressoras do usuário logado |
| POST | /printers | Logado | Cadastra uma impressora |
| PUT | /printers/:id | Dono | Edita uma impressora |
| DELETE | /printers/:id | Dono | Remove uma impressora |
| POST | /printers/:id/jobs | Logado | Contrata uma impressora |
| GET | /me/jobs | Logado | Pedidos feitos pelo usuário |
| GET | /me/received-jobs | Logado | Pedidos recebidos nas impressoras do usuário |
| PATCH | /jobs/:id/status | Dono ou cliente | Muda o status de um pedido |
| DELETE | /jobs/:id | Cliente | Remove um pedido pendente |
| GET | /users | Admin | Lista os usuários |
| GET | /users/:id | Admin | Dados de um usuário (não usada pelo frontend) |
| GET | /users/:id/printers | Admin | Impressoras de um usuário |
| GET | /admin/dashboard | Admin | Totais de usuários e impressões |
| GET | /health | Público | Verifica se a API está no ar (não usada pelo frontend) |

Obs: Todo usuário comum é um Dono ou Cliente em potencial, basta ele ter uma impressora para alugar ou fazer algum pedido