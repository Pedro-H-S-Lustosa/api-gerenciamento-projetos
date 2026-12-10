# API de Gerenciamento de Projetos e Tarefas

API REST desenvolvida em **Laravel 13** para o desafio técnico da PROEG/UFPA, com um **front-end em TypeScript (React + Vite)** que consome a API.

Cada usuário gerencia os **próprios projetos** e, dentro deles, cria e acompanha **tarefas** com status, prioridade e prazo. As **categorias** funcionam como etiquetas reutilizáveis: uma tarefa pode ter várias categorias, e uma categoria pode estar em várias tarefas.

## Sumário

- [Tecnologias](#tecnologias)
- [Modelagem do banco](#modelagem-do-banco)
- [Como rodar com Docker](#como-rodar-com-docker-recomendado)
- [Front-end (TypeScript)](#front-end-typescript)
- [Como rodar sem Docker](#como-rodar-sem-docker)
- [Como rodar os testes](#como-rodar-os-testes)
- [Como testar os endpoints](#como-testar-os-endpoints)
- [Endpoints](#endpoints)
- [Regras de negócio e autorização](#regras-de-negócio-e-autorização)
- [Estrutura do código](#estrutura-do-código)

## Tecnologias

- PHP 8.3 e Laravel 13
- MySQL 8.4
- Laravel Sanctum (autenticação por token)
- PHPUnit (testes automatizados)
- Docker e Docker Compose (PHP-FPM, Nginx e MySQL)
- Postman (coleção pronta em `postman/`)
- Front-end: TypeScript, React 19 e Vite

## Modelagem do banco

```
users 1 ──── N projects 1 ──── N tasks N ──── N categories
                                      (pivô category_task)
```

| Tabela | Colunas |
|---|---|
| `users` | id, name, email (único), birth_date (nullable), gender (nullable), avatar_path (nullable), password, timestamps |
| `projects` | id, user_id (FK, `onDelete cascade`), title, description (nullable), timestamps |
| `tasks` | id, project_id (FK, `onDelete cascade`), title, description (nullable), status, priority, due_date (nullable), timestamps |
| `categories` | id, description (única), timestamps |
| `category_task` | task_id (FK), category_id (FK), timestamps. Chave primária composta pelos dois IDs |

- `status`: `pendente`, `em_andamento` ou `concluida` (padrão: `pendente`).
- `priority`: `baixa`, `media` ou `alta` (padrão: `media`).
- `gender`: `masculino`, `feminino`, `outro` ou `prefiro_nao_informar`.

> **Observação sobre o diagrama:** no diagrama do desafio, a tabela `CATEGORY_TASK` aparece com `id` e `Description`, e a tabela `TASKS` tem uma coluna `category`. Como o texto do desafio diz que as categorias são *"etiquetas reutilizáveis"* e que *"a tabela pivô permite vincular várias categorias a uma mesma tarefa sem duplicar dados"*, a modelagem foi feita como um relacionamento **N:N**: a tabela `categories` guarda as categorias (id, description) e a tabela pivô `category_task` liga tarefas e categorias (task_id, category_id). Por isso a coluna `category` não existe em `tasks`.

Regras de exclusão:

- Apagar um usuário apaga os projetos dele.
- Apagar um projeto apaga as tarefas dele.
- Apagar uma tarefa ou uma categoria remove apenas os vínculos na tabela pivô.

## Como rodar com Docker (recomendado)

Pré-requisitos: [Git](https://git-scm.com/) e [Docker Desktop](https://www.docker.com/products/docker-desktop/).

```bash
git clone https://github.com/Pedro-H-S-Lustosa/api-gerenciamento-projetos.git
cd api-gerenciamento-projetos
docker compose up -d --build --wait
```

Na primeira vez o container instala as dependências, cria o `.env`, gera a `APP_KEY` e roda as migrations sozinho. Isso pode levar alguns minutos. Graças ao `--wait`, o comando **só termina quando a API está pronta** (os containers aparecem como `Healthy` ou `Started`). Se quiser acompanhar o que está acontecendo, rode em outro terminal:

```bash
docker compose logs -f app
```

> **Importante:** não rode comandos `docker compose exec app ...` antes do `up` terminar. Se rodar cedo demais, aparece o erro `Failed opening required '/var/www/html/vendor/autoload.php'`, porque as dependências ainda estão sendo instaladas. É só esperar e rodar de novo.

A API fica em **http://localhost:8000/api** e o front-end em **http://localhost:3000**.

Para popular o banco com dados de exemplo (usuário `teste@example.com`, senha `password`):

```bash
docker compose exec app php artisan db:seed
```

O seeder pode ser rodado mais de uma vez sem erro. Para **apagar tudo e recriar** o banco com os dados de exemplo:

```bash
docker compose exec app php artisan migrate:fresh --seed
```

Comandos úteis:

```bash
docker compose exec app php artisan test   # rodar os testes
docker compose down                         # parar os containers
docker compose down -v                      # parar e apagar o banco
```

Serviços do `docker-compose.yml`:

| Serviço | Função | Porta no seu computador |
|---|---|---|
| `app` | PHP 8.3 FPM com o Laravel (dependências do Composer ficam no volume `vendor`) | — |
| `nginx` | Servidor web | 8000 |
| `db` | MySQL 8.4 | 3307 |
| `frontend` | Front-end em TypeScript (React + Vite) servido por Nginx | 3000 |

## Front-end (TypeScript)

A pasta `frontend/` tem uma interface web feita em **TypeScript com React e Vite** que consome esta API. Com ela dá para:

- entrar, cadastrar-se e sair (token do Sanctum guardado no navegador);
- criar, editar e excluir projetos;
- criar, editar e excluir tarefas, trocar o status direto na lista e filtrar por status, prioridade e categoria;
- gerenciar as categorias e vinculá-las às tarefas;
- abrir as **Configurações** (clicando no nome ou no ícone no topo) para mudar nome, e-mail, data de nascimento, gênero e foto.

Com Docker, ele sobe junto com o `docker compose up -d --build --wait` em **http://localhost:3000**. O Nginx do front repassa as chamadas `/api` para a API, então não é preciso configurar CORS.

Sem Docker (precisa do [Node.js](https://nodejs.org/) 20 ou mais novo e da API rodando em `http://localhost:8000`):

```bash
cd frontend
npm install
npm run dev
```

Depois abra **http://localhost:5173**.

Organização do código:

```
frontend/src/
  api.ts          Funções que chamam a API (fetch + token Bearer) e tratam os erros
  types.ts        Tipos TypeScript das respostas da API
  App.tsx         Login, menu e troca de telas
  pages/          Telas de login, projetos, tarefas do projeto, categorias e configurações
  components/     Ícone do usuário (Avatar), formulário de tarefa, modal e paginação
```

## Como rodar sem Docker

Pré-requisitos: PHP 8.3 ou superior (com as extensões `pdo_mysql`, `mbstring` e `zip`), [Composer](https://getcomposer.org/) e MySQL.

1. Instale as dependências e crie o `.env`:

   ```bash
   git clone https://github.com/Pedro-H-S-Lustosa/api-gerenciamento-projetos.git
   cd api-gerenciamento-projetos
   composer install
   cp .env.example .env
   php artisan key:generate
   ```

2. Crie um banco vazio no MySQL chamado `gerenciamento_projetos` e ajuste no `.env` o usuário e a senha:

   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=gerenciamento_projetos
   DB_USERNAME=root
   DB_PASSWORD=sua_senha
   ```

3. Rode as migrations (com dados de exemplo) e suba o servidor:

   ```bash
   php artisan migrate --seed
   php artisan serve
   ```

   Para apagar tudo e recriar o banco com os dados de exemplo: `php artisan migrate:fresh --seed`.

A API fica disponível em **http://localhost:8000/api**.

## Como rodar os testes

Os testes usam SQLite em memória (configurado no `phpunit.xml`), então não mexem no seu banco.

```bash
php artisan test
```

Com Docker: `docker compose exec app php artisan test`.

São 39 testes cobrindo autenticação, configurações do usuário (perfil e foto), CRUD de projetos, tarefas e categorias, filtros, validações, exclusão em cascata e as regras de permissão (um usuário não acessa os dados de outro). Os testes também rodam automaticamente no GitHub Actions a cada push.

## Como testar os endpoints

### Com o Postman

1. Abra o Postman e clique em **Import**.
2. Selecione o arquivo `postman/api-gerenciamento-projetos.postman_collection.json`.
3. Rode **Autenticação › Registrar** (ou **Login**). O token é salvo automaticamente e usado nas outras requisições.
4. Rode as outras requisições. Os IDs criados (projeto, tarefa, categoria) também são salvos sozinhos.

As pastas estão na ordem de uso, então dá para rodar tudo de uma vez pelo **Runner** do Postman. Se a API estiver em outro endereço, mude a variável `base_url` da coleção.

### Com cURL

```bash
# 1. Registrar e pegar o token
curl -X POST http://localhost:8000/api/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Pedro","email":"pedro@example.com","password":"senha12345","password_confirmation":"senha12345"}'

# 2. Usar o token nas próximas chamadas
curl http://localhost:8000/api/projects -H "Authorization: Bearer SEU_TOKEN"
```

## Endpoints

Todas as rotas começam com `/api`. Com exceção de registro e login, todas exigem o cabeçalho `Authorization: Bearer {token}`.

### Autenticação

| Método | Rota | Descrição |
|---|---|---|
| POST | `/register` | Cria um usuário e retorna o token |
| POST | `/login` | Faz login e retorna o token |
| POST | `/logout` | Revoga o token atual |
| GET | `/me` | Dados do usuário logado |

### Configurações do usuário

| Método | Rota | Descrição |
|---|---|---|
| PUT | `/me` | Atualiza nome, e-mail, data de nascimento (`birth_date`) e gênero (`gender`). Todos opcionais |
| POST | `/me/avatar` | Envia ou troca a foto (form-data, campo `avatar`, JPG/PNG/WEBP até 2 MB) |
| DELETE | `/me/avatar` | Remove a foto |
| GET | `/users/{id}/avatar` | Mostra a foto do usuário (pública, para usar em `<img>`) |

A resposta do usuário traz `avatar_url` com o caminho da foto (ou `null`). A foto é salva em `storage/app/private/avatars` e entregue por essa rota, então não é preciso rodar `storage:link`.

### Projetos

| Método | Rota | Descrição |
|---|---|---|
| GET | `/projects` | Lista os projetos do usuário (paginado) |
| POST | `/projects` | Cria um projeto |
| GET | `/projects/{id}` | Mostra um projeto (com `tasks_count`) |
| PUT/PATCH | `/projects/{id}` | Atualiza um projeto |
| DELETE | `/projects/{id}` | Apaga o projeto e as tarefas dele |

### Tarefas

| Método | Rota | Descrição |
|---|---|---|
| GET | `/projects/{id}/tasks` | Lista as tarefas do projeto (paginado, com filtros) |
| POST | `/projects/{id}/tasks` | Cria uma tarefa no projeto |
| GET | `/tasks/{id}` | Mostra uma tarefa com as categorias |
| PUT/PATCH | `/tasks/{id}` | Atualiza uma tarefa |
| PATCH | `/tasks/{id}/status` | Altera somente o status |
| DELETE | `/tasks/{id}` | Apaga a tarefa |

Filtros da listagem (todos opcionais e combináveis): `?status=pendente`, `?priority=alta`, `?category_id=1`.

Exemplo de corpo para criar uma tarefa:

```json
{
  "title": "Criar tela de login",
  "description": "Usar Sanctum",
  "status": "pendente",
  "priority": "alta",
  "due_date": "2026-12-31",
  "category_ids": [1, 2]
}
```

`category_ids` vincula as categorias à tarefa. Na atualização, se `category_ids` for enviado, ele **substitui** as categorias atuais (envie `[]` para remover todas). Se não for enviado, as categorias continuam as mesmas.

### Categorias

| Método | Rota | Descrição |
|---|---|---|
| GET | `/categories` | Lista as categorias (paginado) |
| POST | `/categories` | Cria uma categoria |
| GET | `/categories/{id}` | Mostra uma categoria (com `tasks_count`) |
| PUT/PATCH | `/categories/{id}` | Atualiza uma categoria |
| DELETE | `/categories/{id}` | Apaga a categoria (as tarefas continuam) |

### Paginação

As listagens retornam `data`, `links` e `meta`. Use `?page=2` para trocar de página e `?per_page=30` para mudar a quantidade de itens (de 1 a 100, padrão 15).

### Códigos de resposta

| Código | Quando acontece |
|---|---|
| 200 | Sucesso |
| 201 | Recurso criado |
| 204 | Recurso apagado (sem corpo) |
| 401 | Token ausente ou inválido |
| 403 | O recurso pertence a outro usuário |
| 404 | Recurso não encontrado |
| 422 | Erro de validação (o campo `errors` diz o que está errado) |

## Regras de negócio e autorização

- Cada usuário só vê e altera os **próprios projetos** e as tarefas desses projetos. Tentar acessar o de outro usuário retorna **403**. Isso é feito com **Policies** (`ProjectPolicy` e `TaskPolicy`).
- As **categorias são compartilhadas**: qualquer usuário autenticado pode usá-las nas próprias tarefas.
- `title` é obrigatório em projetos e tarefas (máximo de 255 caracteres).
- `status` e `priority` só aceitam os valores dos enums.
- `due_date` usa o formato `AAAA-MM-DD` e, ao criar uma tarefa, não pode ser uma data passada.
- A descrição da categoria é obrigatória e única.
- O login tem limite de 10 tentativas por minuto.
- Cada usuário só altera o **próprio perfil** (`UserPolicy`). O e-mail continua único, a data de nascimento precisa ser anterior a hoje e o gênero só aceita os valores do enum.

## Estrutura do código

```
app/
├── Enums/                 TaskStatus, TaskPriority e Gender
├── Http/
│   ├── Controllers/Api/   AuthController, ProfileController, ProjectController, TaskController, CategoryController
│   ├── Middleware/        ForceJsonResponse (toda resposta da API em JSON)
│   ├── Requests/          Form Requests (validação e autorização de cada ação)
│   └── Resources/         API Resources (formato padronizado das respostas)
├── Models/                User, Project, Task, Category (relacionamentos Eloquent)
└── Policies/              ProjectPolicy, TaskPolicy, UserPolicy
database/
├── factories/             Dados falsos para testes e seeders
├── migrations/            Criação das tabelas
└── seeders/               Dados de exemplo
docker/                    Configuração do Nginx e script de inicialização do PHP
frontend/                  Front-end em TypeScript (React + Vite)
postman/                   Coleção do Postman
routes/api.php             Rotas da API
tests/Feature/             Testes dos endpoints
```
