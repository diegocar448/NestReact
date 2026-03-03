# NestReact - Tutorial Completo

Tutorial passo a passo para construir uma aplicacao fullstack com **NestJS** (backend), **React + Vite** (frontend), **PostgreSQL** (banco de dados) e **Docker** (infraestrutura). Inclui sistema completo de **ACL** (Access Control List) com Roles e Permissions.

---

## Visao Geral da Arquitetura

```
┌─────────────────────────────────────────────────────────────────────┐
│                        CLIENTE (Browser)                           │
│                                                                     │
│  React + Vite + MUI + React Router                                 │
│  - SPA (Single Page Application)                                   │
│  - Axios para chamadas HTTP                                        │
│  - Context API para estado global (auth, tema)                     │
│  - DataGrid do MUI com paginacao/ordenacao server-side             │
│  - Guards de rota (PrivateRoute, RoleRoute)                        │
│  - Porta: 5173                                                     │
└────────────────────────────────┬────────────────────────────────────┘
                                 │ HTTP (REST API)
                                 │ Authorization: Bearer <JWT>
                                 ▼
┌─────────────────────────────────────────────────────────────────────┐
│                        SERVIDOR (Backend)                          │
│                                                                     │
│  NestJS + TypeORM + Passport JWT                                   │
│  - Arquitetura modular (cada dominio = 1 modulo NestJS)            │
│  - Guards globais: JwtAuthGuard + RolesGuard                       │
│  - Decorators customizados: @Public(), @Roles(), @Permissions()    │
│  - Paginacao generica reutilizavel (QueryBuilder + helper)         │
│  - Swagger para documentacao automatica da API                     │
│  - Porta: 3000 | Prefixo: /api                                    │
└────────────────────────────────┬────────────────────────────────────┘
                                 │ TypeORM (SQL)
                                 ▼
┌─────────────────────────────────────────────────────────────────────┐
│                        BANCO DE DADOS                              │
│                                                                     │
│  PostgreSQL 16 (Alpine)                                            │
│  - 7 tabelas: users, roles, permissions, categories, products,     │
│    operations + 2 tabelas pivot (user_roles, role_permissions)     │
│  - UUIDs como chaves primarias                                     │
│  - Porta: 5432                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

### Stack Tecnologica

| Camada | Tecnologia | Versao | Funcao |
|--------|-----------|--------|--------|
| **Runtime** | Node.js | 20.x | Executa JavaScript/TypeScript no servidor |
| **Backend Framework** | NestJS | 11.x | Framework opinado com injecao de dependencias, modulos e decorators |
| **ORM** | TypeORM | 0.3.x | Mapeia classes TypeScript para tabelas SQL (entities -> tabelas) |
| **Autenticacao** | Passport + JWT | - | Estrategia stateless: token assinado no login, validado a cada request |
| **Hash de Senhas** | bcryptjs | - | Algoritmo de hash adaptativo em JS puro (custo 12 = ~250ms por hash). Compativel com Alpine Linux |
| **Banco de Dados** | PostgreSQL | 16 | Banco relacional robusto com suporte a UUID, ILIKE, JSON |
| **Frontend Framework** | React | 18.x | Biblioteca para construir interfaces com componentes reutilizaveis |
| **Build Tool** | Vite | 5.x | Dev server com HMR (Hot Module Replacement) instantaneo |
| **UI Library** | Material UI (MUI) | 5.x | Componentes prontos seguindo Material Design (Google) |
| **HTTP Client** | Axios | 1.x | Cliente HTTP com interceptors para token JWT automatico |
| **Roteamento** | React Router | 6.x | Roteamento SPA com suporte a nested routes e outlets |
| **Containers** | Docker + Compose | - | Ambientes isolados e reproduziveis para cada servico |

### Modelo RBAC (Role-Based Access Control)

```
                    ┌─────────────────┐
                    │    USUARIO      │
                    │                 │
                    │ admin@example   │
                    └────────┬────────┘
                             │ tem N roles (ManyToMany)
                             │ tabela pivot: user_roles
                             ▼
                    ┌─────────────────┐
                    │     ROLE        │
                    │                 │
                    │   "admin"       │
                    └────────┬────────┘
                             │ tem N permissions (ManyToMany)
                             │ tabela pivot: role_permissions
                             ▼
                    ┌─────────────────┐
                    │   PERMISSION    │
                    │                 │
                    │ "users.create"  │
                    │ "users.view"    │
                    │ "users.edit"    │
                    │ "users.delete"  │
                    └─────────────────┘

Resultado: Um usuario herda todas as permissions de todas as suas roles.
O admin com role "admin" herda as 24 permissions (6 modulos x 4 acoes).
```

---

## Indice

1. [Pre-requisitos](#1-pre-requisitos)
2. [Estrutura do Projeto](#2-estrutura-do-projeto)
3. [Configuracao do Docker](#3-configuracao-do-docker)
   - [Checkpoint 1: Verificando a infraestrutura](#checkpoint-1-verificando-a-infraestrutura)
4. [Backend - NestJS](#4-backend---nestjs)
   - 4.1 [Criando o projeto](#41-criando-o-projeto)
   - 4.2 [Configuracao do banco de dados](#42-configuracao-do-banco-de-dados)
   - 4.3 [Modulo Common (helpers, DTOs, interfaces)](#43-modulo-common-helpers-dtos-interfaces)
   - 4.4 [Modulo de Permissions](#44-modulo-de-permissions)
   - 4.5 [Modulo de Roles](#45-modulo-de-roles)
   - 4.6 [Modulo de Users](#46-modulo-de-users)
   - 4.7 [Modulo de Auth (JWT)](#47-modulo-de-auth-jwt)
   - 4.8 [Guards globais (JWT + Roles)](#48-guards-globais-jwt--roles)
   - 4.9 [Modulo de Categories](#49-modulo-de-categories)
   - 4.10 [Modulo de Products](#410-modulo-de-products)
   - 4.11 [Modulo de Operations](#411-modulo-de-operations)
   - 4.12 [Registrando tudo no AppModule](#412-registrando-tudo-no-appmodule)
   - 4.13 [Seed do banco de dados](#413-seed-do-banco-de-dados)
   - 4.14 [Swagger (documentacao da API)](#414-swagger-documentacao-da-api)
   - [Checkpoint 2: Testando o backend](#checkpoint-2-testando-o-backend)
5. [Frontend - React + Vite + MUI](#5-frontend---react--vite--mui)
   - 5.1 [Criando o projeto](#51-criando-o-projeto)
   - 5.2 [Configuracao do Axios](#52-configuracao-do-axios)
   - 5.3 [Types (tipagens)](#53-types-tipagens)
   - 5.4 [API Services](#54-api-services)
   - 5.5 [Contexts (Auth e Theme)](#55-contexts-auth-e-theme)
   - 5.6 [Hooks customizados](#56-hooks-customizados)
   - 5.7 [Guards de rota](#57-guards-de-rota)
   - 5.8 [Layout (Header, Sidebar, MainLayout)](#58-layout-header-sidebar-mainlayout)
   - 5.9 [Dashboard](#59-dashboard)
   - 5.10 [Paginas de autenticacao (Login, Register)](#510-paginas-de-autenticacao)
   - 5.11 [Paginas CRUD (Categories, Products, Operations)](#511-paginas-crud-categories-products-operations)
   - 5.12 [Paginas ACL (Users, Roles, Permissions)](#512-paginas-acl-users-roles-permissions)
   - 5.13 [Rotas da aplicacao (App.tsx)](#513-rotas-da-aplicacao-apptsx)
   - [Checkpoint 3: Aplicacao completa](#checkpoint-3-aplicacao-completa)
6. [Referencia Rapida](#6-referencia-rapida)
7. [Credenciais de Teste](#7-credenciais-de-teste)
8. [Diagrama do Banco de Dados](#8-diagrama-do-banco-de-dados)
9. [Endpoints da API](#9-endpoints-da-api)
10. [Fluxo de Autenticacao e Autorizacao](#10-fluxo-de-autenticacao-e-autorizacao)
11. [Dicas e Notas Importantes](#11-dicas-e-notas-importantes)

---

## 1. Pre-requisitos

Instale as ferramentas abaixo antes de comecar:

| Ferramenta | Versao minima | Para que serve |
|------------|--------------|----------------|
| **Node.js** | 20.x | Runtime JavaScript — executa o codigo no servidor e ferramentas de build |
| **npm** | 9.x | Gerenciador de pacotes — instala bibliotecas e gerencia dependencias |
| **Docker** | 24.x | Containers — empacota aplicacoes em ambientes isolados e reproduziveis |
| **Docker Compose** | 2.x | Orquestracao — define e executa multiplos containers com um unico comando |
| **Git** | 2.x | Controle de versao — rastreia mudancas no codigo e permite colaboracao |

Verifique as instalacoes:

```bash
node --version    # v20.x+
npm --version     # 9.x+
docker --version  # 24.x+
docker compose version  # 2.x+
```

---

## 2. Estrutura do Projeto

```
nestreact/
├── docker-compose.yml          # Define os 3 servicos: postgres, backend, frontend
├── .env                        # Variaveis de ambiente (senhas, portas, secrets)
├── .gitignore                  # Arquivos que o Git deve ignorar
├── README.md                   # Este arquivo — documentacao completa do projeto
│
├── backend/                    # API NestJS (porta 3000)
│   ├── Dockerfile              # Instrucoes para construir a imagem Docker do backend
│   ├── package.json            # Dependencias e scripts npm do backend
│   ├── tsconfig.json           # Configuracao do compilador TypeScript
│   ├── nest-cli.json           # Configuracao do CLI do NestJS (plugins, build)
│   └── src/
│       ├── main.ts             # PONTO DE ENTRADA — cria o app, configura Swagger, CORS, pipes
│       ├── app.module.ts       # MODULO RAIZ — importa todos os modulos e registra guards globais
│       │
│       ├── config/
│       │   └── database.config.ts    # Configuracao da conexao com PostgreSQL via TypeORM
│       │
│       ├── database/
│       │   └── seed.ts               # Script standalone para popular o banco com dados iniciais
│       │
│       ├── common/                   # Codigo COMPARTILHADO usado por todos os modulos
│       │   ├── decorators/           # Decorators customizados do NestJS
│       │   │   ├── public.decorator.ts      # @Public() — marca rota como publica (sem JWT)
│       │   │   ├── roles.decorator.ts       # @Roles('admin') — exige role especifica
│       │   │   └── permissions.decorator.ts # @Permissions('users.create') — exige permission
│       │   ├── guards/               # Implementam a logica de autenticacao/autorizacao
│       │   │   ├── jwt-auth.guard.ts        # Valida JWT em toda request (exceto @Public)
│       │   │   └── roles.guard.ts           # Verifica se user tem @Roles ou @Permissions exigidas
│       │   ├── dto/
│       │   │   └── pagination-query.dto.ts  # DTO base com page, limit, sortBy, sortOrder
│       │   ├── helpers/
│       │   │   └── pagination.helper.ts     # Funcao generica paginate() para QueryBuilder
│       │   └── interfaces/
│       │       └── paginated-result.interface.ts  # Tipo { data, total, page, limit, totalPages }
│       │
│       ├── auth/                     # AUTENTICACAO — login, registro, perfil
│       │   ├── auth.module.ts        # Configura JWT (secret, expiracao) e Passport
│       │   ├── auth.service.ts       # Logica: hash bcryptjs, gerar JWT, validar credenciais
│       │   ├── auth.controller.ts    # Rotas: POST /register, POST /login, GET /profile
│       │   ├── dto/
│       │   │   ├── login.dto.ts      # Validacao: email (IsEmail) + password (IsNotEmpty)
│       │   │   └── register.dto.ts   # Validacao: name + email + password (MinLength 6)
│       │   └── strategies/
│       │       └── jwt.strategy.ts   # Extrai JWT do header, carrega user com roles+permissions
│       │
│       ├── users/                    # CRUD de usuarios (admin only)
│       │   ├── users.module.ts
│       │   ├── users.service.ts      # Hash de senha, soft delete, busca com permissions
│       │   ├── users.controller.ts   # Todas as rotas exigem @Roles('admin')
│       │   ├── dto/                  # CreateUserDto, UpdateUserDto, FilterUserDto
│       │   └── entities/
│       │       └── user.entity.ts    # Campos: name, email, password(hidden), isActive, roles(M2M)
│       │
│       ├── roles/                    # CRUD de roles (admin only para escrita)
│       │   ├── roles.module.ts       # Importa PermissionsModule para associar permissions
│       │   ├── roles.service.ts      # Associa permissionIds ao criar/atualizar role
│       │   ├── roles.controller.ts
│       │   ├── dto/
│       │   └── entities/
│       │       └── role.entity.ts    # Campos: name, description, permissions(M2M via JoinTable)
│       │
│       ├── permissions/              # CRUD de permissions (admin only para escrita)
│       │   ├── permissions.module.ts
│       │   ├── permissions.service.ts
│       │   ├── permissions.controller.ts
│       │   ├── dto/
│       │   └── entities/
│       │       └── permission.entity.ts  # Campos: name (ex: "users.create"), description
│       │
│       ├── categories/               # CRUD de categorias (admin/manager para escrita)
│       │   ├── categories.module.ts
│       │   ├── categories.service.ts # Filtros: name(ILIKE), isActive, datas
│       │   ├── categories.controller.ts
│       │   ├── dto/
│       │   └── entities/
│       │       └── category.entity.ts  # Campos: name, description, isActive, products(OneToMany)
│       │
│       ├── products/                 # CRUD de produtos (admin/manager para escrita)
│       │   ├── products.module.ts    # Importa CategoriesModule para FK
│       │   ├── products.service.ts   # Filtros: name, categoryId, priceMin/Max, isActive, datas
│       │   ├── products.controller.ts
│       │   ├── dto/
│       │   └── entities/
│       │       └── product.entity.ts # Campos: name, price, categoryId(FK), category(ManyToOne)
│       │
│       └── operations/               # CRUD de operacoes (admin/manager para escrita)
│           ├── operations.module.ts
│           ├── operations.service.ts # Modulo mais simples — sem relacoes
│           ├── operations.controller.ts
│           ├── dto/
│           └── entities/
│               └── operation.entity.ts  # Campos: name, status(boolean)
│
└── frontend/                   # SPA React (porta 5173)
    ├── Dockerfile              # Instrucoes para construir a imagem Docker do frontend
    ├── package.json            # Dependencias: React, MUI, Axios, React Router, Day.js
    ├── vite.config.ts          # Config do Vite: porta 5173, host 0.0.0.0 (Docker)
    ├── index.html              # HTML base — Vite injeta o bundle React aqui
    └── src/
        ├── main.tsx            # PONTO DE ENTRADA — monta providers (Theme, Auth, Router)
        ├── App.tsx             # ROTAS — define todas as rotas com protecao por role
        │
        ├── api/                # Camada de comunicacao HTTP com o backend
        │   ├── axios.ts        # Instancia Axios com baseURL + interceptors (token, 401)
        │   ├── auth.api.ts     # authApi.login(), .register(), .getProfile()
        │   ├── categories.api.ts
        │   ├── products.api.ts
        │   ├── operations.api.ts
        │   ├── users.api.ts
        │   ├── roles.api.ts
        │   └── permissions.api.ts
        │
        ├── types/              # Tipagens TypeScript para cada modulo
        │   ├── common.types.ts       # PaginatedResponse<T> — formato padrao de listagem
        │   ├── auth.types.ts         # User, LoginRequest, RegisterRequest, AuthResponse
        │   ├── category.types.ts
        │   ├── product.types.ts
        │   ├── operation.types.ts
        │   ├── user.types.ts
        │   ├── role.types.ts
        │   └── permission.types.ts
        │
        ├── contexts/           # Estado global da aplicacao (Context API do React)
        │   ├── AuthContext.tsx  # user, token, login(), logout(), hasRole(), hasPermission()
        │   └── ThemeContext.tsx # Toggle dark/light mode
        │
        ├── hooks/              # Hooks customizados reutilizaveis
        │   ├── useAuth.ts            # Atalho para useContext(AuthContext)
        │   └── useServerDataGrid.ts  # Conecta MUI DataGrid com API paginada do backend
        │
        ├── components/
        │   ├── Guards/         # Componentes de protecao de rotas
        │   │   ├── PrivateRoute.tsx   # Redireciona para /login se nao autenticado
        │   │   └── RoleRoute.tsx      # Redireciona para / se nao tem a role exigida
        │   ├── Layout/         # Estrutura visual da aplicacao
        │   │   ├── Header.tsx         # AppBar com titulo, toggle tema e botao logout
        │   │   ├── Sidebar.tsx        # Menu lateral com itens condicionais por role
        │   │   └── MainLayout.tsx     # Wrapper: Header + Sidebar + Outlet (conteudo)
        │   └── Shared/
        │       └── ConfirmDialog.tsx  # Dialog reutilizavel "Deseja excluir?"
        │
        └── pages/              # Cada pagina da aplicacao
            ├── Login.tsx
            ├── Register.tsx
            ├── Dashboard.tsx
            ├── Categories/
            │   ├── CategoriesList.tsx    # DataGrid + filtros + acoes
            │   └── CategoryForm.tsx      # Formulario criar/editar
            ├── Products/
            │   ├── ProductsList.tsx
            │   └── ProductForm.tsx
            ├── Operations/
            │   ├── OperationsList.tsx
            │   └── OperationsForm.tsx
            ├── Users/
            │   ├── UsersList.tsx
            │   └── UserForm.tsx
            ├── Roles/
            │   ├── RolesList.tsx
            │   └── RoleForm.tsx         # Checkboxes agrupados por modulo
            └── Permissions/
                ├── PermissionsList.tsx
                └── PermissionForm.tsx
```

---

## 3. Configuracao do Docker

### 3.1 Arquivo `.env` (raiz do projeto)

Crie na raiz do projeto. Este arquivo contem TODAS as variaveis de ambiente usadas pelos containers:

```env
# ========================================
# BANCO DE DADOS — PostgreSQL
# ========================================
DB_HOST=localhost           # Hostname do Postgres (localhost para dev local, "postgres" dentro do Docker)
DB_PORT=5432                # Porta padrao do PostgreSQL
DB_USER=postgres            # Usuario do banco (NAO usar "postgres" em producao!)
DB_PASSWORD=postgres        # Senha do banco (TROCAR em producao!)
DB_NAME=nestreact           # Nome do banco de dados que sera criado automaticamente

# ========================================
# AUTENTICACAO — JWT (JSON Web Token)
# ========================================
JWT_SECRET=nestreact-jwt-secret-change-in-production-2024   # Chave secreta para assinar tokens (TROCAR em producao!)
JWT_EXPIRES_IN=1d           # Tempo de expiracao do token (1d = 1 dia, 1h = 1 hora, 30m = 30 minutos)

# ========================================
# PORTAS E URLS
# ========================================
BACKEND_PORT=3000           # Porta do servidor NestJS
VITE_API_URL=http://localhost:3000/api   # URL base da API usada pelo frontend (prefixo VITE_ obrigatorio)
```

> **IMPORTANTE sobre `VITE_API_URL`**: O Vite so expoe variaveis de ambiente que comecam com `VITE_` para o frontend. Qualquer variavel sem esse prefixo nao sera acessivel no browser.

### 3.2 Arquivo `docker-compose.yml`

```yaml
version: '3.8'      # Versao do formato do Docker Compose

services:
  # ========================================
  # SERVICO 1: Banco de Dados PostgreSQL
  # ========================================
  postgres:
    image: postgres:16-alpine          # Imagem oficial do Postgres, versao Alpine (mais leve)
    environment:
      POSTGRES_DB: ${DB_NAME:-nestreact}         # Cria o banco automaticamente ao iniciar
      POSTGRES_USER: ${DB_USER:-postgres}        # Define o usuario admin do banco
      POSTGRES_PASSWORD: ${DB_PASSWORD:-postgres} # Define a senha do usuario admin
    ports:
      - '5432:5432'                    # Mapeia porta do container para a maquina host
    volumes:
      - pgdata:/var/lib/postgresql/data  # Volume nomeado — dados persistem mesmo recriando o container
    healthcheck:
      test: ['CMD-SHELL', 'pg_isready -U ${DB_USER:-postgres}']  # Verifica se o Postgres esta pronto
      interval: 5s       # Verifica a cada 5 segundos
      timeout: 5s        # Timeout de cada verificacao
      retries: 5         # Tenta 5 vezes antes de marcar como unhealthy

  # ========================================
  # SERVICO 2: Backend NestJS
  # ========================================
  backend:
    build:
      context: ./backend             # Diretorio onde esta o Dockerfile do backend
      dockerfile: Dockerfile
    ports:
      - '3000:3000'                  # API acessivel em http://localhost:3000
    environment:
      DB_HOST: postgres              # Dentro do Docker, os containers se comunicam pelo nome do servico
      DB_PORT: 5432
      DB_USER: ${DB_USER:-postgres}
      DB_PASSWORD: ${DB_PASSWORD:-postgres}
      DB_NAME: ${DB_NAME:-nestreact}
      JWT_SECRET: ${JWT_SECRET:-nestreact-jwt-secret-change-in-production-2024}
      JWT_EXPIRES_IN: ${JWT_EXPIRES_IN:-1d}
    depends_on:
      postgres:
        condition: service_healthy   # So inicia o backend APOS o Postgres estar healthy
    volumes:
      - ./backend:/app               # Bind mount — codigo local reflete dentro do container (hot-reload)
      - /app/node_modules            # Volume anonimo — evita sobrescrever node_modules do container

  # ========================================
  # SERVICO 3: Frontend React + Vite
  # ========================================
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    ports:
      - '5173:5173'                  # Dev server acessivel em http://localhost:5173
    environment:
      VITE_API_URL: http://localhost:3000/api   # URL que o browser usa para chamar a API
    volumes:
      - ./frontend:/app
      - /app/node_modules
    depends_on:
      - backend                      # So inicia apos o backend subir

volumes:
  pgdata:     # Volume nomeado para persistir dados do PostgreSQL entre restarts
```

**O que cada servico faz:**

- **postgres**: Banco de dados PostgreSQL 16. Os dados persistem no volume `pgdata` — mesmo que voce destrua e recrie o container, os dados permanecem. **Cuidado:** `docker compose down -v` apaga o volume e todos os dados!
- **backend**: API NestJS na porta 3000. Usa `service_healthy` para garantir que o Postgres ja esta aceitando conexoes antes de subir.
- **frontend**: SPA React na porta 5173. O Vite roda em modo dev com HMR (Hot Module Replacement) — qualquer mudanca no codigo atualiza o browser instantaneamente.

> **Nota sobre `DB_HOST`**: No desenvolvimento local (sem Docker), o host eh `localhost`. Dentro do Docker Compose, os containers se comunicam pelo nome do servico (ex: `postgres`), que o Docker resolve automaticamente via DNS interno.

> **Nota para usuarios WSL2**: Se ao rodar `docker compose build` aparecer o erro `failed to solve: error getting credentials`, edite o arquivo `~/.docker/config.json` dentro do WSL e remova o campo `credsStore`:
> ```json
> { "auths": {} }
> ```
> Em seguida, proteja o arquivo contra sobrescrita do Docker Desktop: `chmod 444 ~/.docker/config.json`

### 3.3 Arquivo `.gitignore`

```
node_modules/       # Dependencias instaladas (reinstaladas via npm install)
dist/               # Build de producao (gerado via npm run build)
.env                # Variaveis de ambiente com senhas (NUNCA commitar!)
*.log               # Logs do npm e Node.js
.DS_Store           # Metadados do macOS (irrelevantes para o projeto)
coverage/           # Relatorios de cobertura de testes
```

---

### Checkpoint 1: Verificando a infraestrutura

Antes de escrever qualquer codigo, vamos garantir que o Docker e o PostgreSQL estao funcionando corretamente.

```bash
# Sobe apenas o banco de dados
docker compose up postgres

# Em outro terminal, verifique que o Postgres esta pronto
docker compose exec postgres pg_isready -U postgres
# Esperado: localhost:5432 - accepting connections

# Teste a conexao e veja o banco criado automaticamente
docker compose exec postgres psql -U postgres -d nestreact -c '\dt'
# Esperado: "Did not find any relations." (ainda nao criamos tabelas)

# Pare o container (sem -v para nao perder dados)
docker compose down
```

> **Se o `docker compose build` falhar** com `error getting credentials` no WSL2, veja a nota na secao 3.2 sobre como corrigir o `~/.docker/config.json`.

Se voce viu `accepting connections`, o ambiente esta pronto. Vamos construir o backend!

---

## 4. Backend - NestJS

### 4.1 Criando o projeto

```bash
# Instale o CLI do NestJS globalmente
# O CLI fornece comandos como "nest new", "nest generate", "nest build"
npm install -g @nestjs/cli

# Crie o projeto backend com TypeScript strict mode e sem inicializar git (usamos o git da raiz)
nest new backend --strict --skip-git

# Entre na pasta do backend
cd backend
```

**Instale as dependencias do projeto:**

```bash
# === DEPENDENCIAS DE PRODUCAO ===
# @nestjs/config      -> Carrega variaveis de ambiente do .env (ConfigModule.forRoot())
# @nestjs/typeorm      -> Integracao do NestJS com TypeORM (TypeOrmModule.forRoot())
# typeorm              -> ORM que mapeia entities TypeScript para tabelas SQL
# pg                   -> Driver PostgreSQL para Node.js (usado pelo TypeORM)
# @nestjs/jwt          -> Modulo para gerar e validar tokens JWT
# @nestjs/passport     -> Integracao do NestJS com Passport.js (estrategias de auth)
# passport             -> Framework de autenticacao para Node.js
# passport-jwt         -> Estrategia Passport para validar JWT em headers
# @nestjs/swagger      -> Gera documentacao interativa da API (Swagger UI)
# bcryptjs             -> Hash de senhas em JS puro (usa bcryptjs em vez de bcrypt para compatibilidade com Alpine Linux)
# class-transformer    -> Transforma objetos planos em instancias de classe (usado nos DTOs)
# class-validator      -> Decorators de validacao (@IsEmail, @IsNotEmpty, @MinLength, etc.)
# reflect-metadata     -> Necessario para decorators TypeScript funcionarem
# rxjs                 -> Programacao reativa (dependencia interna do NestJS)
npm install @nestjs/config @nestjs/typeorm typeorm pg \
  @nestjs/jwt @nestjs/passport passport passport-jwt \
  @nestjs/swagger bcryptjs class-transformer class-validator \
  reflect-metadata rxjs

# === DEPENDENCIAS DE DESENVOLVIMENTO ===
# @types/bcryptjs      -> Tipagens TypeScript para a lib bcryptjs
# @types/passport-jwt  -> Tipagens TypeScript para passport-jwt
# ts-node              -> Executa TypeScript diretamente (usado no seed e testes)
npm install -D @types/bcryptjs @types/passport-jwt ts-node
```

> **Por que `bcryptjs` e nao `bcrypt`?** O pacote `bcrypt` (nativo em C++) requer compilacao com `node-gyp` e depende de `python` e `make`. No Alpine Linux (imagem Docker `node:20-alpine`), a libc usada eh musl (nao glibc), o que causa segfaults (exit code 139) em tempo de execucao. O `bcryptjs` eh uma implementacao 100% JavaScript com a mesma API — funciona em qualquer ambiente sem compilacao nativa.

**Dockerfile do backend** (`backend/Dockerfile`):

```dockerfile
FROM node:20-alpine    # Imagem base: Node.js 20 sobre Alpine Linux (imagem minima ~50MB)
WORKDIR /app           # Define o diretorio de trabalho dentro do container
COPY package*.json ./  # Copia package.json e package-lock.json (para cache de camadas Docker)
RUN npm ci             # Instala dependencias de forma deterministica (usa package-lock.json)
COPY . .               # Copia o restante do codigo
CMD ["npm", "run", "start:dev"]  # Inicia o NestJS em modo desenvolvimento com hot-reload
```

> **Por que `npm ci` e nao `npm install`?** O `ci` (clean install) eh mais rapido, usa exatamente as versoes do `package-lock.json`, e garante builds reproduziveis.

**tsconfig.json** do backend:

```json
{
  "compilerOptions": {
    "module": "nodenext",               // Sistema de modulos do Node.js moderno (ESM + CJS)
    "moduleResolution": "nodenext",     // Resolucao de modulos compativel com Node.js (exige .js nos imports)
    "resolvePackageJsonExports": true,  // Respeita o campo "exports" dos package.json de bibliotecas
    "esModuleInterop": true,            // Permite import padrao de modulos CommonJS (ex: import bcrypt from 'bcrypt')
    "isolatedModules": true,            // Garante que cada arquivo pode ser transpilado individualmente
    "declaration": true,                // Gera arquivos .d.ts com tipagens
    "removeComments": true,             // Remove comentarios no JavaScript gerado
    "emitDecoratorMetadata": true,      // ESSENCIAL para NestJS — emite metadados de decorators em runtime
    "experimentalDecorators": true,     // ESSENCIAL para NestJS — habilita syntax de decorators (@Injectable, etc.)
    "allowSyntheticDefaultImports": true, // Permite import default mesmo sem "default" export
    "target": "ES2023",                 // Compila para ES2023 (Node 20 suporta nativamente)
    "sourceMap": true,                  // Gera source maps para debug
    "outDir": "./dist",                 // Diretorio de saida do build
    "baseUrl": "./",                    // Base para resolucao de caminhos
    "incremental": true,                // Compila apenas arquivos modificados (mais rapido)
    "skipLibCheck": true,               // Pula verificacao de tipos em .d.ts (mais rapido)
    "strictNullChecks": true,           // Trata null e undefined como tipos distintos
    "forceConsistentCasingInFileNames": true, // Previne bugs de case-sensitivity em imports
    "noImplicitAny": false,             // Permite variaveis sem tipo (tipagem gradual)
    "strictBindCallApply": false,       // Nao verifica tipos em bind/call/apply
    "noFallthroughCasesInSwitch": false  // Permite fallthrough em switch/case
  }
}
```

> **IMPORTANTE sobre `"module": "nodenext"`**: Esta configuracao exige que todos os imports locais usem extensao `.js`, mesmo para arquivos `.ts`. Exemplo: `import { User } from './user.entity.js'`. Isso acontece porque o TypeScript compila `.ts` para `.js`, e o Node.js em modo ESM precisa da extensao real do arquivo em disco.

**nest-cli.json**:

```json
{
  "$schema": "https://json.schemastore.org/nest-cli",    // Schema para autocomplete no editor
  "collection": "@nestjs/schematics",                    // Schematics usados pelo "nest generate"
  "sourceRoot": "src",                                    // Pasta raiz do codigo fonte
  "compilerOptions": {
    "deleteOutDir": false,                                // NAO apaga dist/ antes de compilar (necessario para Docker volumes)
    "plugins": ["@nestjs/swagger"]                        // Plugin que gera metadados do Swagger automaticamente
  }
}
```

> **Sobre `deleteOutDir: false`**: Em desenvolvimento com Docker, o bind mount (`./backend:/app`) compartilha a pasta `dist/` entre host e container. Se `deleteOutDir` fosse `true`, o NestJS tentaria deletar essa pasta a cada recompilacao, causando erro `EBUSY: resource busy or locked` pois o Docker mantem um lock no mount point. Com `false`, o compilador apenas sobrescreve os arquivos existentes.

> **Sobre o plugin `@nestjs/swagger`**: Este plugin analisa os DTOs e entities do projeto em tempo de compilacao e gera automaticamente a documentacao do Swagger. Sem ele, voce precisaria adicionar decorators `@ApiProperty()` em cada campo manualmente.

**Adicionar a linha em scripts do package.json**:

```json
"scripts": {
    "build": "nest build",                           // Compila TypeScript para JavaScript em /dist
    "format": "prettier --write \"src/**/*.ts\" \"test/**/*.ts\"",  // Formata codigo com Prettier
    "start": "nest start",                           // Inicia a aplicacao (sem watch)
    "start:dev": "nest start --watch",               // Inicia com hot-reload (recompila ao salvar)
    "start:debug": "nest start --debug --watch",     // Hot-reload + debug port (9229)
    "start:prod": "node dist/main",                  // Producao: executa o JS compilado diretamente
    "lint": "eslint \"{src,apps,libs,test}/**/*.ts\" --fix",  // Linter com auto-fix
    "test": "jest",                                  // Executa testes unitarios
    "test:watch": "jest --watch",                    // Testes com re-run automatico
    "test:cov": "jest --coverage",                   // Testes com relatorio de cobertura
    "test:debug": "node --inspect-brk -r tsconfig-paths/register -r ts-node/register node_modules/.bin/jest --runInBand",
    "test:e2e": "jest --config ./test/jest-e2e.json", // Testes end-to-end
    "seed": "npx tsx src/database/seed.ts"           // Popula o banco com dados iniciais (usa tsx para compatibilidade)
  },
```

> **Por que `npx tsx` e nao `ts-node`?** O `tsx` lida melhor com projetos que usam `moduleResolution: "nodenext"` e imports com extensao `.js`. O `ts-node` tem problemas conhecidos com essa configuracao.

### 4.2 Configuracao do banco de dados

Crie `src/config/database.config.ts`:

```typescript
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

/**
 * Retorna as opcoes de conexao com o banco de dados PostgreSQL.
 *
 * COMO FUNCIONA:
 * - O NestJS chama esta funcao no AppModule via TypeOrmModule.forRoot()
 * - O TypeORM usa essas opcoes para criar um pool de conexoes com o Postgres
 * - As variaveis de ambiente vem do .env (via ConfigModule) ou do docker-compose.yml
 *
 * OPCOES IMPORTANTES:
 * - autoLoadEntities: true  -> Nao precisa listar entities manualmente; o TypeORM
 *   descobre automaticamente as entities registradas em cada modulo via
 *   TypeOrmModule.forFeature([Entity])
 * - synchronize: true -> Cria/altera tabelas automaticamente baseado nas entities.
 *   NUNCA use em producao — use migrations para controle seguro do schema.
 */
export const databaseConfig = (): TypeOrmModuleOptions => ({
  type: 'postgres',                                    // Driver do banco de dados
  host: process.env.DB_HOST || 'localhost',            // Hostname (localhost ou nome do container Docker)
  port: parseInt(process.env.DB_PORT || '5432', 10),   // Porta do Postgres (parseInt converte string -> number)
  username: process.env.DB_USER || 'postgres',         // Usuario do banco
  password: process.env.DB_PASSWORD || 'postgres',     // Senha do banco
  database: process.env.DB_NAME || 'nestreact',        // Nome do banco de dados
  autoLoadEntities: true,   // Descobre entities dos modulos automaticamente
  synchronize: true,         // Sincroniza schema com entities (APENAS em desenvolvimento!)
});
```

### 4.3 Modulo Common (helpers, DTOs, interfaces)

Este modulo contem codigo reutilizado em TODOS os outros modulos. Ele nao eh um modulo NestJS registrado no `AppModule` — sao apenas arquivos utilitarios importados diretamente.

#### 4.3.1 Interface `PaginatedResult`

Crie `src/common/interfaces/paginated-result.interface.ts`:

```typescript
/**
 * Interface generica para respostas paginadas da API.
 * O tipo generico <T> representa o tipo da entidade retornada.
 *
 * Exemplo de resposta:
 * {
 *   "data": [{ id: "...", name: "Eletronicos" }, ...],   // Itens da pagina atual
 *   "total": 50,          // Total de registros no banco (todas as paginas)
 *   "page": 1,            // Pagina atual
 *   "limit": 10,          // Itens por pagina
 *   "totalPages": 5       // Total de paginas (Math.ceil(total / limit))
 * }
 */
export interface PaginatedResult<T> {
  data: T[];         // Array de itens da pagina atual
  total: number;     // Contagem total de registros que atendem aos filtros
  page: number;      // Numero da pagina atual (base 1)
  limit: number;     // Quantidade de itens por pagina
  totalPages: number; // Total de paginas disponiveis
}
```

#### 4.3.2 DTO `PaginationQueryDto`

Crie `src/common/dto/pagination-query.dto.ts`:

```typescript
import { IsOptional, IsInt, Min, Max, IsString, IsIn } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * DTO base para paginacao, ordenacao e limite.
 * Todos os DTOs de filtro estendem esta classe para herdar esses campos.
 *
 * USO:
 *   GET /api/categories?page=2&limit=20&sortBy=name&sortOrder=ASC
 *
 * COMO FUNCIONA:
 * - O ValidationPipe do NestJS (configurado no main.ts) valida e transforma
 *   os query params automaticamente usando os decorators abaixo.
 * - @Type(() => Number) converte a string "2" (query param) para o numero 2.
 * - Valores default garantem que a API funciona mesmo sem parametros.
 */
export class PaginationQueryDto {
  @IsOptional()                    // Campo nao obrigatorio
  @Type(() => Number)              // Converte string -> number (query params sempre chegam como string)
  @IsInt()                         // Deve ser inteiro (nao aceita 1.5)
  @Min(1)                          // Minimo: pagina 1
  page?: number = 1;               // Default: primeira pagina

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)                          // Minimo: 1 item por pagina
  @Max(100)                        // Maximo: 100 itens por pagina (protege contra abuso)
  limit?: number = 10;             // Default: 10 itens por pagina

  @IsOptional()
  @IsString()
  sortBy?: string = 'createdAt';   // Default: ordenar por data de criacao

  @IsOptional()
  @IsIn(['ASC', 'DESC'])           // So aceita ASC ou DESC (case-sensitive)
  sortOrder?: 'ASC' | 'DESC' = 'DESC';  // Default: mais recentes primeiro
}
```

#### 4.3.3 Helper `paginate()`

Crie `src/common/helpers/pagination.helper.ts`:

```typescript
import { ObjectLiteral, SelectQueryBuilder } from 'typeorm';
import { PaginationQueryDto } from '../dto/pagination-query.dto.js';
import { PaginatedResult } from '../interfaces/paginated-result.interface.js';

/**
 * Funcao generica de paginacao que funciona com QUALQUER entidade.
 *
 * COMO FUNCIONA:
 * 1. Recebe um QueryBuilder ja construido (com filtros WHERE aplicados pelo service)
 * 2. Aplica ordenacao (ORDER BY), offset (SKIP) e limite (TAKE)
 * 3. Executa a query com getManyAndCount() que retorna [dados, total] em uma unica query SQL
 * 4. Retorna o resultado no formato PaginatedResult
 *
 * EXEMPLO DE USO no service:
 *   const qb = this.categoryRepo.createQueryBuilder('category');
 *   qb.andWhere('category.name ILIKE :name', { name: '%elet%' });
 *   return paginate(qb, query, 'category');
 *
 * SQL GERADO (exemplo):
 *   SELECT * FROM categories WHERE name ILIKE '%elet%'
 *   ORDER BY category.createdAt DESC
 *   LIMIT 10 OFFSET 0
 *
 * @param qb - QueryBuilder com filtros ja aplicados
 * @param query - Parametros de paginacao (page, limit, sortBy, sortOrder)
 * @param alias - Alias da tabela no QueryBuilder (ex: 'category', 'product')
 */
export async function paginate<T extends ObjectLiteral>(
  qb: SelectQueryBuilder<T>,
  query: PaginationQueryDto,
  alias: string,
): Promise<PaginatedResult<T>> {
  const page = query.page ?? 1;                   // Pagina atual (default 1)
  const limit = query.limit ?? 10;                // Itens por pagina (default 10)
  const sortBy = query.sortBy ?? 'createdAt';     // Campo de ordenacao
  const sortOrder = query.sortOrder ?? 'DESC';    // Direcao da ordenacao

  qb.orderBy(`${alias}.${sortBy}`, sortOrder);    // ORDER BY category.createdAt DESC
  qb.skip((page - 1) * limit);                    // OFFSET: pula itens das paginas anteriores
  qb.take(limit);                                 // LIMIT: pega N itens

  // getManyAndCount() executa 2 queries em uma:
  // 1. SELECT ... LIMIT ... OFFSET ... (dados da pagina)
  // 2. SELECT COUNT(*) (total de registros)
  const [data, total] = await qb.getManyAndCount();

  return {
    data,                                          // Itens da pagina atual
    total,                                         // Total absoluto de registros
    page,                                          // Pagina atual
    limit,                                         // Itens por pagina
    totalPages: Math.ceil(total / limit),          // Total de paginas (arredonda pra cima)
  };
}
```

#### 4.3.4 Decorators customizados

**O que sao decorators?** Sao funcoes especiais do TypeScript que adicionam metadados a classes, metodos ou propriedades. O NestJS usa esses metadados em runtime para tomar decisoes (ex: esta rota eh publica? Que roles sao necessarias?).

Crie `src/common/decorators/public.decorator.ts`:

```typescript
import { SetMetadata } from '@nestjs/common';

// Chave usada para armazenar e recuperar o metadado no Reflector
export const IS_PUBLIC_KEY = 'isPublic';

/**
 * Decorator @Public() — marca uma rota como PUBLICA (nao exige JWT).
 *
 * COMO FUNCIONA:
 * 1. @Public() chama SetMetadata('isPublic', true) no metodo do controller
 * 2. O JwtAuthGuard verifica esse metadado usando o Reflector
 * 3. Se isPublic === true, o guard permite acesso sem token JWT
 *
 * EXEMPLO:
 *   @Public()
 *   @Post('login')
 *   login() { ... }    // Esta rota NAO exige autenticacao
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
```

Crie `src/common/decorators/roles.decorator.ts`:

```typescript
import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';

/**
 * Decorator @Roles() — exige que o usuario tenha pelo menos UMA das roles especificadas.
 *
 * LOGICA: OR (basta ter uma)
 *   @Roles('admin', 'manager')  -> Aceita admin OU manager
 *
 * O RolesGuard verifica esse metadado e compara com as roles do usuario logado.
 *
 * EXEMPLO:
 *   @Roles('admin')
 *   @Delete(':id')
 *   remove() { ... }    // Somente admin pode deletar
 */
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);
```

Crie `src/common/decorators/permissions.decorator.ts`:

```typescript
import { SetMetadata } from '@nestjs/common';

export const PERMISSIONS_KEY = 'permissions';

/**
 * Decorator @Permissions() — exige que o usuario tenha pelo menos UMA das permissions.
 *
 * LOGICA: OR (basta ter uma)
 *   @Permissions('categories.create', 'categories.edit')  -> Aceita qualquer uma
 *
 * Diferenca entre @Roles e @Permissions:
 * - @Roles verifica o NOME da role (ex: 'admin')
 * - @Permissions verifica permissions individuais (ex: 'categories.create')
 * - @Permissions eh mais granular e flexivel
 *
 * EXEMPLO:
 *   @Permissions('products.create')
 *   @Post()
 *   create() { ... }    // Qualquer usuario com permission 'products.create'
 */
export const Permissions = (...permissions: string[]) => SetMetadata(PERMISSIONS_KEY, permissions);
```

### 4.4 Modulo de Permissions

Permissions sao as **unidades atomicas de autorizacao**. Cada permission representa uma acao especifica em um modulo (ex: `categories.view`, `products.create`, `users.delete`). Permissions sao agrupadas em Roles.

#### Entity

Crie `src/permissions/entities/permission.entity.ts`:

```typescript
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

/**
 * Entidade Permission — representa uma permissao no sistema.
 *
 * TABELA: permissions
 * COLUNAS: id (UUID), name (unico), description, createdAt, updatedAt
 *
 * CONVENCAO DE NOMES:
 * O nome segue o padrao "modulo.acao":
 *   - categories.view    -> Pode ver categorias
 *   - categories.create  -> Pode criar categorias
 *   - users.delete       -> Pode deletar usuarios
 *
 * RELACOES:
 * - ManyToMany com Role (via tabela pivot role_permissions)
 *   A relacao eh definida na entity Role, nao aqui.
 */
@Entity('permissions')       // Nome da tabela no banco de dados
export class Permission {
  @PrimaryGeneratedColumn('uuid')    // Gera UUID v4 automaticamente (ex: "a1b2c3d4-...")
  id: string;

  @Column({ type: 'varchar', length: 100, unique: true })  // Nome unico, max 100 caracteres
  name: string;              // Ex: "categories.create"

  @Column({ type: 'varchar', length: 255, nullable: true })  // Descricao opcional
  description: string;       // Ex: "Criar categorias"

  @CreateDateColumn()        // Preenchido automaticamente pelo TypeORM ao inserir
  createdAt: Date;

  @UpdateDateColumn()        // Atualizado automaticamente pelo TypeORM ao salvar
  updatedAt: Date;
}
```

#### DTOs

Crie `src/permissions/dto/create-permission.dto.ts`:

```typescript
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

/**
 * DTO para criacao de permission.
 *
 * O QUE EH UM DTO?
 * Data Transfer Object — define o formato dos dados que a API aceita.
 * Os decorators de validacao (@IsNotEmpty, @IsString, etc.) sao verificados
 * automaticamente pelo ValidationPipe configurado no main.ts.
 *
 * Se o body enviado nao atende as validacoes, o NestJS retorna 400 Bad Request
 * com uma lista detalhada dos erros.
 *
 * BODY ESPERADO:
 * {
 *   "name": "reports.view",              // Obrigatorio
 *   "description": "Visualizar relatorios"  // Opcional
 * }
 */
export class CreatePermissionDto {
  @IsNotEmpty()           // Nao pode ser vazio ("" ou null)
  @IsString()             // Deve ser uma string
  @MaxLength(100)         // Maximo 100 caracteres (compativel com a coluna VARCHAR(100))
  name: string;

  @IsOptional()           // Campo nao obrigatorio
  @IsString()
  @MaxLength(255)         // Maximo 255 caracteres
  description?: string;   // O "?" indica que a propriedade pode ser undefined
}
```

Crie `src/permissions/dto/update-permission.dto.ts`:

```typescript
import { PartialType } from '@nestjs/swagger';
import { CreatePermissionDto } from './create-permission.dto.js';

/**
 * DTO para atualizacao de permission.
 *
 * PartialType(CreatePermissionDto) faz MAGICA:
 * - Pega todos os campos do CreatePermissionDto
 * - Torna TODOS opcionais (adiciona @IsOptional em cada um)
 * - Preserva todas as outras validacoes (@IsString, @MaxLength, etc.)
 *
 * Resultado: voce pode enviar { "name": "novo.nome" } sem description,
 * ou { "description": "nova desc" } sem name, ou ambos.
 */
export class UpdatePermissionDto extends PartialType(CreatePermissionDto) {}
```

Crie `src/permissions/dto/filter-permission.dto.ts`:

```typescript
import { IsOptional, IsString } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';

/**
 * DTO para filtros de busca de permissions.
 * Estende PaginationQueryDto para herdar: page, limit, sortBy, sortOrder.
 *
 * QUERY PARAMS:
 *   GET /api/permissions?name=users&page=1&limit=10&sortBy=name&sortOrder=ASC
 *
 * O campo "name" filtra por ILIKE (case-insensitive, match parcial):
 *   name=users -> encontra "users.view", "users.create", "users.edit", etc.
 */
export class FilterPermissionDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  name?: string;   // Filtro parcial por nome (ILIKE '%valor%')
}
```

#### Service

Crie `src/permissions/permissions.service.ts`:

```typescript
import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Permission } from './entities/permission.entity.js';
import { CreatePermissionDto } from './dto/create-permission.dto.js';
import { UpdatePermissionDto } from './dto/update-permission.dto.js';
import { FilterPermissionDto } from './dto/filter-permission.dto.js';
import { paginate } from '../common/helpers/pagination.helper.js';
import type { PaginatedResult } from '../common/interfaces/paginated-result.interface.js';

/**
 * Service de Permissions — contem toda a logica de negocio.
 *
 * @Injectable() marca a classe para o sistema de injecao de dependencias do NestJS.
 * O NestJS cria UMA instancia (singleton) e a injeta onde for solicitada.
 *
 * PADRAO USADO:
 * Controller -> Service -> Repository -> Banco
 * - Controller: recebe HTTP request, delega para o service
 * - Service: aplica logica de negocio, usa o repository
 * - Repository: executa queries SQL via TypeORM
 */
@Injectable()
export class PermissionsService {
  constructor(
    // @InjectRepository(Permission) injeta o Repository do TypeORM para a entity Permission.
    // O Repository fornece metodos prontos: find(), findOne(), save(), remove(), createQueryBuilder()
    @InjectRepository(Permission)
    private readonly permissionRepo: Repository<Permission>,
  ) {}

  /**
   * Lista permissions com paginacao e filtro por nome.
   *
   * COMO FUNCIONA:
   * 1. Cria um QueryBuilder (permite construir SQL de forma programatica)
   * 2. Se o filtro "name" foi enviado, adiciona WHERE com ILIKE (busca parcial, case-insensitive)
   * 3. Delega paginacao para o helper paginate()
   *
   * SQL GERADO (exemplo com filtro):
   *   SELECT * FROM permissions
   *   WHERE name ILIKE '%users%'
   *   ORDER BY createdAt DESC
   *   LIMIT 10 OFFSET 0
   */
  async findAll(query: FilterPermissionDto): Promise<PaginatedResult<Permission>> {
    const qb = this.permissionRepo.createQueryBuilder('permission');

    // Filtro parcial por nome: "users" encontra "users.view", "users.create", etc.
    if (query.name) {
      qb.andWhere('permission.name ILIKE :name', { name: `%${query.name}%` });
    }

    return paginate(qb, query, 'permission');
  }

  /**
   * Busca UMA permission por ID.
   * Lanca NotFoundException (HTTP 404) se nao encontrar.
   */
  async findOne(id: string): Promise<Permission> {
    const permission = await this.permissionRepo.findOne({ where: { id } });
    if (!permission) throw new NotFoundException('Permissao nao encontrada');
    return permission;
  }

  /**
   * Busca multiplas permissions por IDs.
   * Usado pelo RolesService para associar permissions a uma role.
   */
  async findByIds(ids: string[]): Promise<Permission[]> {
    return this.permissionRepo.findByIds(ids);
  }

  /**
   * Cria uma nova permission.
   * Verifica duplicidade de nome antes de criar (ConflictException = HTTP 409).
   */
  async create(dto: CreatePermissionDto): Promise<Permission> {
    // Verifica se ja existe permission com esse nome
    const exists = await this.permissionRepo.findOne({ where: { name: dto.name } });
    if (exists) throw new ConflictException('Permissao com esse nome ja existe');

    // create() cria a instancia em memoria (nao salva no banco)
    const permission = this.permissionRepo.create(dto);
    // save() persiste no banco e retorna a entity com ID gerado
    return this.permissionRepo.save(permission);
  }

  /**
   * Atualiza uma permission existente.
   * Verifica se o novo nome ja existe em outra permission.
   */
  async update(id: string, dto: UpdatePermissionDto): Promise<Permission> {
    const permission = await this.findOne(id);   // Lanca 404 se nao existir

    // Se o nome esta sendo alterado, verifica duplicidade
    if (dto.name && dto.name !== permission.name) {
      const exists = await this.permissionRepo.findOne({ where: { name: dto.name } });
      if (exists) throw new ConflictException('Permissao com esse nome ja existe');
    }

    // Object.assign copia as propriedades do dto para a entity
    Object.assign(permission, dto);
    return this.permissionRepo.save(permission);
  }

  /**
   * Remove uma permission do banco.
   * ATENCAO: Isso tambem remove as relacoes na tabela pivot role_permissions.
   */
  async remove(id: string): Promise<void> {
    const permission = await this.findOne(id);   // Lanca 404 se nao existir
    await this.permissionRepo.remove(permission);
  }
}
```

#### Controller

Crie `src/permissions/permissions.controller.ts`:

```typescript
import { Controller, Get, Post, Patch, Delete, Param, Query, Body } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { PermissionsService } from './permissions.service.js';
import { CreatePermissionDto } from './dto/create-permission.dto.js';
import { UpdatePermissionDto } from './dto/update-permission.dto.js';
import { FilterPermissionDto } from './dto/filter-permission.dto.js';
import { Roles } from '../common/decorators/roles.decorator.js';

/**
 * Controller de Permissions — define as rotas HTTP e delega para o service.
 *
 * DECORATORS DE CLASSE:
 * - @ApiTags('Permissions')  -> Agrupa no Swagger sob a tag "Permissions"
 * - @ApiBearerAuth()         -> Mostra o icone de cadeado no Swagger (requer JWT)
 * - @Controller('permissions') -> Todas as rotas comecam com /api/permissions
 *                                (o prefixo /api vem do setGlobalPrefix no main.ts)
 *
 * ACESSO:
 * - GET (listagem e detalhe): qualquer usuario AUTENTICADO pode acessar
 * - POST, PATCH, DELETE: somente usuarios com role 'admin'
 */
@ApiTags('Permissions')
@ApiBearerAuth()
@Controller('permissions')
export class PermissionsController {
  // O NestJS injeta automaticamente a instancia do PermissionsService
  constructor(private readonly permissionsService: PermissionsService) {}

  // GET /api/permissions?page=1&limit=10&name=users
  // @Query() extrai e valida os query params usando o FilterPermissionDto
  @Get()
  findAll(@Query() query: FilterPermissionDto) {
    return this.permissionsService.findAll(query);
  }

  // GET /api/permissions/a1b2c3d4-...
  // @Param('id') extrai o parametro :id da URL
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.permissionsService.findOne(id);
  }

  // POST /api/permissions   Body: { name: "...", description: "..." }
  // @Roles('admin') -> Somente admin pode criar permissions
  // @Body() extrai e valida o body da request usando o CreatePermissionDto
  @Post()
  @Roles('admin')
  create(@Body() dto: CreatePermissionDto) {
    return this.permissionsService.create(dto);
  }

  // PATCH /api/permissions/a1b2c3d4-...   Body: { name: "..." }
  // PATCH (nao PUT) porque aceita atualizacao parcial
  @Patch(':id')
  @Roles('admin')
  update(@Param('id') id: string, @Body() dto: UpdatePermissionDto) {
    return this.permissionsService.update(id, dto);
  }

  // DELETE /api/permissions/a1b2c3d4-...
  @Delete(':id')
  @Roles('admin')
  remove(@Param('id') id: string) {
    return this.permissionsService.remove(id);
  }
}
```

#### Module

Crie `src/permissions/permissions.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Permission } from './entities/permission.entity.js';
import { PermissionsService } from './permissions.service.js';
import { PermissionsController } from './permissions.controller.js';

/**
 * Modulo de Permissions — encapsula entity, service e controller.
 *
 * CONCEITO DE MODULO NO NESTJS:
 * Cada modulo eh uma unidade autonoma que agrupa:
 * - imports: modulos/entities que este modulo precisa
 * - controllers: rotas HTTP que este modulo expoe
 * - providers: services/logica de negocio
 * - exports: o que este modulo disponibiliza para OUTROS modulos
 *
 * TypeOrmModule.forFeature([Permission]):
 *   Registra a entity Permission no escopo deste modulo.
 *   Isso permite injetar Repository<Permission> no service via @InjectRepository().
 *
 * exports: [PermissionsService]:
 *   Permite que o modulo de Roles importe este modulo e use o PermissionsService
 *   para buscar permissions ao criar/atualizar roles.
 */
@Module({
  imports: [TypeOrmModule.forFeature([Permission])],  // Registra entity para Repository
  controllers: [PermissionsController],                // Rotas HTTP
  providers: [PermissionsService],                     // Logica de negocio
  exports: [PermissionsService],                       // Exporta para outros modulos usarem
})
export class PermissionsModule {}
```

### 4.5 Modulo de Roles

Roles agrupam permissions. Um usuario pode ter varias roles (many-to-many). Exemplo: a role "admin" tem 24 permissions, a role "manager" tem 12.

#### Entity

Crie `src/roles/entities/role.entity.ts`:

```typescript
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { Permission } from '../../permissions/entities/permission.entity.js';

/**
 * Entidade Role — representa um papel/funcao no sistema.
 *
 * TABELA: roles
 * RELACAO: ManyToMany com Permission (tabela pivot: role_permissions)
 *
 * CONCEITO @JoinTable:
 * - Define QUEM eh o "dono" da relacao ManyToMany
 * - Cria a tabela pivot automaticamente com as colunas definidas
 * - Ao salvar uma Role com permissions, o TypeORM insere na tabela pivot automaticamente
 * - A tabela pivot role_permissions contem apenas 2 colunas: role_id e permission_id
 *
 * CONCEITO eager vs lazy:
 * - eager: true  -> Carrega as permissions SEMPRE que buscar uma role (mais queries)
 * - eager: false -> Carrega as permissions SOMENTE quando solicitado (leftJoinAndSelect)
 * - Usamos false para evitar queries desnecessarias na listagem
 */
@Entity('roles')
export class Role {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  name: string;                    // Ex: "admin", "manager", "user"

  @Column({ type: 'varchar', length: 255, nullable: true })
  description: string;             // Ex: "Administrador com acesso total"

  @ManyToMany(() => Permission, { eager: false })   // Relacao N:N com Permission (carrega sob demanda)
  @JoinTable({
    name: 'role_permissions',                        // Nome da tabela pivot no banco
    joinColumn: { name: 'role_id', referencedColumnName: 'id' },          // FK desta entity (Role)
    inverseJoinColumn: { name: 'permission_id', referencedColumnName: 'id' },  // FK da outra entity (Permission)
  })
  permissions: Permission[];       // Array de permissions associadas a esta role

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

#### DTOs

Crie `src/roles/dto/create-role.dto.ts`:

```typescript
import { IsArray, IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

/**
 * DTO para criacao de role.
 *
 * BODY ESPERADO:
 * {
 *   "name": "viewer",                                        // Obrigatorio
 *   "description": "Somente visualizacao",                  // Opcional
 *   "permissionIds": ["uuid-1", "uuid-2", "uuid-3"]        // Opcional — IDs das permissions
 * }
 *
 * NOTA sobre permissionIds:
 * Enviamos IDs (strings UUID) e nao objetos Permission completos.
 * O service busca as permissions pelo ID e associa via TypeORM.
 * @IsUUID('4', { each: true }) valida que CADA item do array eh um UUID v4.
 */
export class CreateRoleDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  description?: string;

  @IsOptional()
  @IsArray()                          // Deve ser um array
  @IsUUID('4', { each: true })        // Cada elemento do array deve ser UUID v4
  permissionIds?: string[];            // Array de IDs de permissions a associar
}
```

Crie `src/roles/dto/update-role.dto.ts`:

```typescript
import { PartialType } from '@nestjs/swagger';
import { CreateRoleDto } from './create-role.dto.js';

// Todos os campos do CreateRoleDto se tornam opcionais
export class UpdateRoleDto extends PartialType(CreateRoleDto) {}
```

Crie `src/roles/dto/filter-role.dto.ts`:

```typescript
import { IsOptional, IsString } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';

// Herda page, limit, sortBy, sortOrder e adiciona filtro por nome
export class FilterRoleDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  name?: string;       // Filtro parcial por nome (ILIKE)
}
```

#### Service

Crie `src/roles/roles.service.ts`:

```typescript
import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from './entities/role.entity.js';
import { CreateRoleDto } from './dto/create-role.dto.js';
import { UpdateRoleDto } from './dto/update-role.dto.js';
import { FilterRoleDto } from './dto/filter-role.dto.js';
import { PermissionsService } from '../permissions/permissions.service.js';
import { paginate } from '../common/helpers/pagination.helper.js';
import type { PaginatedResult } from '../common/interfaces/paginated-result.interface.js';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepo: Repository<Role>,

    // PermissionsService eh injetado porque precisamos buscar permissions por ID
    // ao criar/atualizar roles. Isso so funciona porque o RolesModule importa o PermissionsModule.
    private readonly permissionsService: PermissionsService,
  ) {}

  /**
   * Lista roles com suas permissions.
   * leftJoinAndSelect carrega as permissions de cada role na mesma query.
   */
  async findAll(query: FilterRoleDto): Promise<PaginatedResult<Role>> {
    const qb = this.roleRepo.createQueryBuilder('role')
      .leftJoinAndSelect('role.permissions', 'permission');   // JOIN com tabela pivot + permissions

    if (query.name) {
      qb.andWhere('role.name ILIKE :name', { name: `%${query.name}%` });
    }
    return paginate(qb, query, 'role');
  }

  async findOne(id: string): Promise<Role> {
    const role = await this.roleRepo.findOne({
      where: { id },
      relations: ['permissions'],     // Carrega permissions via relacao definida na entity
    });
    if (!role) throw new NotFoundException('Role nao encontrada');
    return role;
  }

  /**
   * Cria uma role e associa permissions.
   *
   * FLUXO:
   * 1. Verifica se ja existe role com o mesmo nome
   * 2. Cria a entity Role com nome e descricao
   * 3. Se permissionIds foi enviado, busca as permissions no banco
   * 4. Associa as permissions a role
   * 5. save() persiste a role E insere na tabela pivot role_permissions
   */
  async create(dto: CreateRoleDto): Promise<Role> {
    const exists = await this.roleRepo.findOne({ where: { name: dto.name } });
    if (exists) throw new ConflictException('Role com esse nome ja existe');

    const role = this.roleRepo.create({ name: dto.name, description: dto.description });

    // Se enviou permissionIds, busca as entities Permission correspondentes
    if (dto.permissionIds?.length) {
      role.permissions = await this.permissionsService.findByIds(dto.permissionIds);
    }

    // save() insere na tabela "roles" E na tabela pivot "role_permissions"
    return this.roleRepo.save(role);
  }

  async update(id: string, dto: UpdateRoleDto): Promise<Role> {
    const role = await this.findOne(id);

    if (dto.name && dto.name !== role.name) {
      const exists = await this.roleRepo.findOne({ where: { name: dto.name } });
      if (exists) throw new ConflictException('Role com esse nome ja existe');
    }

    if (dto.name !== undefined) role.name = dto.name;
    if (dto.description !== undefined) role.description = dto.description;

    // Se permissionIds foi enviado (mesmo que array vazio), atualiza as associacoes
    if (dto.permissionIds !== undefined) {
      role.permissions = dto.permissionIds.length
        ? await this.permissionsService.findByIds(dto.permissionIds)   // Novas permissions
        : [];   // Array vazio = remove todas as permissions da role
    }

    return this.roleRepo.save(role);
  }

  async remove(id: string): Promise<void> {
    const role = await this.findOne(id);
    await this.roleRepo.remove(role);   // Remove a role E as relacoes na tabela pivot
  }
}
```

#### Controller

Crie `src/roles/roles.controller.ts`:

```typescript
import { Controller, Get, Post, Patch, Delete, Param, Query, Body } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { RolesService } from './roles.service.js';
import { CreateRoleDto } from './dto/create-role.dto.js';
import { UpdateRoleDto } from './dto/update-role.dto.js';
import { FilterRoleDto } from './dto/filter-role.dto.js';
import { Roles } from '../common/decorators/roles.decorator.js';

// Mesmo padrao do PermissionsController:
// GET = qualquer autenticado | POST/PATCH/DELETE = admin only
@ApiTags('Roles')
@ApiBearerAuth()
@Controller('roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Get()
  findAll(@Query() query: FilterRoleDto) {
    return this.rolesService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.rolesService.findOne(id);
  }

  @Post()
  @Roles('admin')
  create(@Body() dto: CreateRoleDto) {
    return this.rolesService.create(dto);
  }

  @Patch(':id')
  @Roles('admin')
  update(@Param('id') id: string, @Body() dto: UpdateRoleDto) {
    return this.rolesService.update(id, dto);
  }

  @Delete(':id')
  @Roles('admin')
  remove(@Param('id') id: string) {
    return this.rolesService.remove(id);
  }
}
```

#### Module

Crie `src/roles/roles.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Role } from './entities/role.entity.js';
import { RolesService } from './roles.service.js';
import { RolesController } from './roles.controller.js';
import { PermissionsModule } from '../permissions/permissions.module.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Role]),   // Registra entity Role para injecao de Repository
    PermissionsModule,                  // Importa para poder usar PermissionsService (findByIds)
  ],
  controllers: [RolesController],
  providers: [RolesService],
  exports: [RolesService],             // Exporta para o modulo de Users poder usar
})
export class RolesModule {}
```

### 4.6 Modulo de Users

#### Entity

Crie `src/users/entities/user.entity.ts`:

```typescript
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { Role } from '../../roles/entities/role.entity.js';

/**
 * Entidade User — representa um usuario do sistema.
 *
 * TABELA: users
 * RELACAO: ManyToMany com Role (tabela pivot: user_roles)
 *
 * DESTAQUES:
 * - password com select: false -> Nunca retorna em queries normais (seguranca)
 * - isActive: boolean -> Usado para soft delete (desativar ao inves de excluir)
 * - roles: ManyToMany -> Um usuario pode ter N roles simultaneamente
 */
@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'varchar', unique: true, length: 255 })
  email: string;                   // Unique = nao permite emails duplicados

  @Column({ type: 'varchar', select: false })
  password: string;
  // select: false -> O TypeORM NUNCA inclui este campo em SELECT automaticos.
  // Para incluir (ex: no login), use: .addSelect('user.password') no QueryBuilder

  @Column({ type: 'boolean', default: true })
  isActive: boolean;               // Soft delete: false = conta desativada

  @ManyToMany(() => Role, { eager: false })
  @JoinTable({
    name: 'user_roles',            // Tabela pivot: user_roles (user_id, role_id)
    joinColumn: { name: 'user_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'role_id', referencedColumnName: 'id' },
  })
  roles: Role[];                   // Roles do usuario (admin, manager, user, etc.)

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

#### DTOs

Crie `src/users/dto/create-user.dto.ts`:

```typescript
import { IsArray, IsEmail, IsNotEmpty, IsOptional, IsString, IsUUID, MinLength } from 'class-validator';

/**
 * BODY ESPERADO:
 * {
 *   "name": "Novo Usuario",
 *   "email": "novo@example.com",
 *   "password": "123456",          // MinLength(6) — minimo 6 caracteres
 *   "roleIds": ["uuid-da-role"]    // Opcional — IDs das roles a atribuir
 * }
 */
export class CreateUserDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsEmail()          // Valida formato de email (ex: user@domain.com)
  email: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(6)       // Senha minima de 6 caracteres
  password: string;

  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })   // Cada item deve ser UUID v4
  roleIds?: string[];
}
```

Crie `src/users/dto/update-user.dto.ts`:

```typescript
import { IsArray, IsBoolean, IsOptional, IsString, IsUUID } from 'class-validator';

/**
 * DTO para atualizacao de usuario.
 * NAO inclui email e password (nao podem ser alterados por esta rota).
 * Para trocar senha, seria necessario criar uma rota separada (nao implementada).
 */
export class UpdateUserDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;      // Permite ativar/desativar usuario

  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  roleIds?: string[];      // Permite trocar as roles do usuario
}
```

Crie `src/users/dto/filter-user.dto.ts`:

```typescript
import { IsOptional, IsString, IsDate } from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';

/**
 * DTO de filtros de busca de usuarios.
 *
 * QUERY PARAMS (todos opcionais):
 *   GET /api/users?name=admin&email=example&role=admin&isActive=true&page=1
 *
 * @Transform para isActive:
 *   Query params sempre chegam como string. O @Transform converte a string "true"
 *   para o boolean true. Necessario porque @IsBoolean() rejeitaria a string "true".
 *
 * @Type(() => Date) para datas:
 *   Converte strings ISO (ex: "2024-01-01") para objetos Date do JavaScript.
 */
export class FilterUserDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  role?: string;         // Filtra por nome de role (ex: "admin")

  @IsOptional()
  @Transform(({ value }) => value === 'true')   // "true" -> true, qualquer outra coisa -> false
  isActive?: boolean;

  @IsOptional()
  @Type(() => Date)      // Converte string ISO -> Date
  @IsDate()
  createdAtFrom?: Date;  // Filtro: criados A PARTIR desta data

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  createdAtTo?: Date;    // Filtro: criados ATE esta data
}
```

#### Service

Crie `src/users/users.service.ts`:

```typescript
import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from './entities/user.entity.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { FilterUserDto } from './dto/filter-user.dto.js';
import { paginate } from '../common/helpers/pagination.helper.js';
import type { PaginatedResult } from '../common/interfaces/paginated-result.interface.js';
import { Role } from '../roles/entities/role.entity.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,

    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
  ) {}

  /**
   * Cria um novo usuario com senha hash e roles opcionais.
   *
   * FLUXO:
   * 1. Verifica se o email ja esta em uso (ConflictException = HTTP 409)
   * 2. Faz hash da senha com bcrypt (custo 12 = ~250ms, seguro contra brute force)
   * 3. Cria a entity User com os dados + hash
   * 4. Se roleIds foi enviado, busca e associa as roles
   * 5. Salva no banco e remove a senha do retorno
   *
   * SOBRE bcrypt.hash(password, 12):
   * - O numero 12 eh o "custo" (salt rounds)
   * - Cada incremento DOBRA o tempo de processamento
   * - 10 = ~10ms | 12 = ~250ms | 14 = ~1s
   * - Custo 12 eh um bom equilíbrio entre seguranca e performance
   */
  async create(dto: CreateUserDto): Promise<User> {
    // Verifica duplicidade de email
    const exists = await this.usersRepository.findOne({ where: { email: dto.email } });
    if (exists) throw new ConflictException('Email already in use');

    // Hash da senha — NUNCA armazene senhas em texto puro!
    const hashedPassword = await bcrypt.hash(dto.password, 12);

    const user = this.usersRepository.create({
      name: dto.name,
      email: dto.email,
      password: hashedPassword,       // Armazena o HASH, nao a senha original
    });

    // Associa roles se foram enviadas
    if (dto.roleIds?.length) {
      user.roles = await this.roleRepository.findByIds(dto.roleIds);
    }

    const saved = await this.usersRepository.save(user);
    delete (saved as any).password;   // Remove senha do objeto retornado (seguranca)
    return saved;
  }

  /**
   * Lista usuarios com filtros e paginacao.
   * leftJoinAndSelect carrega as roles de cada usuario.
   */
  async findAll(filter: FilterUserDto): Promise<PaginatedResult<User>> {
    const qb = this.usersRepository.createQueryBuilder('user')
      .leftJoinAndSelect('user.roles', 'role');    // JOIN com tabela pivot + roles

    // Aplicacao condicional de filtros (cada IF adiciona uma clausula WHERE)
    if (filter.name) qb.andWhere('user.name ILIKE :name', { name: `%${filter.name}%` });
    if (filter.email) qb.andWhere('user.email ILIKE :email', { email: `%${filter.email}%` });
    if (filter.role) qb.andWhere('role.name = :roleName', { roleName: filter.role });
    if (filter.isActive !== undefined) qb.andWhere('user.isActive = :isActive', { isActive: filter.isActive });
    if (filter.createdAtFrom) qb.andWhere('user.createdAt >= :from', { from: filter.createdAtFrom });
    if (filter.createdAtTo) qb.andWhere('user.createdAt <= :to', { to: filter.createdAtTo });

    return paginate(qb, filter, 'user');
  }

  /**
   * Busca um usuario por ID com roles e permissions (2 niveis de relacao).
   */
  async findOne(id: string): Promise<User> {
    const user = await this.usersRepository.findOne({
      where: { id },
      relations: ['roles', 'roles.permissions'],   // Carrega roles E as permissions de cada role
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  /**
   * Busca usuario por email COM password e todas as permissions.
   * Usado APENAS no login (AuthService) e no JwtStrategy.
   *
   * COMO FUNCIONA:
   * - .addSelect('user.password') -> Inclui o campo password (normalmente excluido por select: false)
   * - leftJoinAndSelect encadeado -> Carrega user -> roles -> permissions em UMA query
   *
   * SQL GERADO:
   *   SELECT user.*, user.password, role.*, permission.*
   *   FROM users user
   *   LEFT JOIN user_roles ur ON ur.user_id = user.id
   *   LEFT JOIN roles role ON role.id = ur.role_id
   *   LEFT JOIN role_permissions rp ON rp.role_id = role.id
   *   LEFT JOIN permissions permission ON permission.id = rp.permission_id
   *   WHERE user.email = 'admin@example.com'
   */
  async findByEmailWithPermissions(email: string): Promise<User | null> {
    return this.usersRepository
      .createQueryBuilder('user')
      .addSelect('user.password')                        // Inclui password (excluido por padrao)
      .leftJoinAndSelect('user.roles', 'role')           // JOIN user -> roles
      .leftJoinAndSelect('role.permissions', 'permission') // JOIN roles -> permissions
      .where('user.email = :email', { email })
      .getOne();
  }

  async update(id: string, dto: UpdateUserDto): Promise<User> {
    const user = await this.findOne(id);
    if (dto.name !== undefined) user.name = dto.name;
    if (dto.isActive !== undefined) user.isActive = dto.isActive;
    if (dto.roleIds !== undefined) {
      user.roles = dto.roleIds.length
        ? await this.roleRepository.findByIds(dto.roleIds)
        : [];
    }
    return this.usersRepository.save(user);
  }

  /**
   * SOFT DELETE — nao remove o usuario do banco, apenas desativa.
   * Isso preserva dados historicos (logs, relacoes, etc.).
   */
  async remove(id: string): Promise<void> {
    const user = await this.findOne(id);
    user.isActive = false;                   // Marca como inativo
    await this.usersRepository.save(user);   // Salva a alteracao
  }
}
```

#### Controller

Crie `src/users/users.controller.ts`:

```typescript
import { Controller, Get, Post, Patch, Delete, Param, Body, Query, ParseUUIDPipe } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UsersService } from './users.service.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { FilterUserDto } from './dto/filter-user.dto.js';
import { Roles } from '../common/decorators/roles.decorator.js';

/**
 * Controller de Users — SOMENTE admin pode acessar TODAS as rotas.
 *
 * ParseUUIDPipe: valida que o :id na URL eh um UUID valido.
 * Se nao for UUID, retorna 400 Bad Request antes mesmo de chamar o service.
 */
@ApiTags('users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @Roles('admin')       // Somente admin pode criar usuarios
  create(@Body() dto: CreateUserDto) {
    return this.usersService.create(dto);
  }

  @Get()
  @Roles('admin')       // Somente admin pode listar usuarios
  findAll(@Query() filter: FilterUserDto) {
    return this.usersService.findAll(filter);
  }

  @Get(':id')
  @Roles('admin')
  findOne(@Param('id', ParseUUIDPipe) id: string) {    // ParseUUIDPipe valida formato UUID
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  @Roles('admin')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateUserDto) {
    return this.usersService.update(id, dto);
  }

  @Delete(':id')
  @Roles('admin')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.remove(id);   // Soft delete (desativa)
  }
}
```

#### Module

Crie `src/users/users.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity.js';
import { Role } from '../roles/entities/role.entity.js';
import { UsersService } from './users.service.js';
import { UsersController } from './users.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([User, Role])],   // Registra AMBAS entities (User e Role)
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],       // Exporta para o AuthModule usar (login, registro)
})
export class UsersModule {}
```

### 4.7 Modulo de Auth (JWT)

O modulo de autenticacao implementa o fluxo de login/registro usando **JWT (JSON Web Token)**. Tokens sao **stateless** — o servidor nao armazena sessoes, cada request carrega seu proprio token.

#### DTOs

Crie `src/auth/dto/login.dto.ts`:

```typescript
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

// Body: { "email": "admin@example.com", "password": "123456" }
export class LoginDto {
  @IsEmail()       // Valida formato de email
  @IsNotEmpty()    // Nao pode ser vazio
  email: string;

  @IsString()
  @IsNotEmpty()
  password: string;
}
```

Crie `src/auth/dto/register.dto.ts`:

```typescript
import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

// Body: { "name": "Novo", "email": "novo@example.com", "password": "123456" }
export class RegisterDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @MinLength(6)     // Senha minima de 6 caracteres
  password: string;
}
```

#### JWT Strategy

Crie `src/auth/strategies/jwt.strategy.ts`:

```typescript
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UsersService } from '../../users/users.service.js';

/**
 * Interface do payload armazenado DENTRO do token JWT.
 * Quando geramos o JWT no login, incluimos { sub: userId, email: userEmail }.
 */
interface JwtPayload {
  sub: string;     // "sub" (subject) eh uma convencao JWT para o ID do usuario
  email: string;
}

/**
 * JwtStrategy — executada automaticamente em TODA request autenticada.
 *
 * FLUXO COMPLETO:
 * 1. Cliente envia: Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
 * 2. ExtractJwt.fromAuthHeaderAsBearerToken() extrai o token do header
 * 3. Passport verifica a assinatura do token com o secretOrKey
 * 4. Se o token eh valido, chama validate() com o payload decodificado
 * 5. validate() carrega o usuario COMPLETO do banco (com roles e permissions)
 * 6. O objeto retornado por validate() eh colocado em req.user
 * 7. O RolesGuard usa req.user para verificar @Roles() e @Permissions()
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly usersService: UsersService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),  // Extrai JWT do header Authorization
      ignoreExpiration: false,                                     // Rejeita tokens expirados
      secretOrKey: process.env.JWT_SECRET || 'nestreact-jwt-secret',  // Chave para verificar assinatura
    });
  }

  /**
   * Chamado APOS o Passport validar a assinatura do JWT.
   * Recebe o payload decodificado e deve retornar o objeto que sera req.user.
   *
   * IMPORTANTE: Aqui carregamos as permissions "frescas" do banco a cada request.
   * Isso significa que se um admin alterar as permissions de um usuario,
   * a mudanca tem efeito IMEDIATO (nao precisa fazer novo login).
   */
  async validate(payload: JwtPayload) {
    // Busca usuario com TODAS as roles e permissions
    const user = await this.usersService.findByEmailWithPermissions(payload.email);

    // Se o usuario nao existe ou foi desativado, rejeita o token
    if (!user || !user.isActive) {
      throw new UnauthorizedException();
    }

    // "Flatten" das permissions: extrai de todas as roles em um unico Set (sem duplicatas)
    // Ex: admin tem role "admin" com 24 permissions -> Set com 24 nomes unicos
    const permissions = new Set<string>();
    user.roles?.forEach((role) => {
      role.permissions?.forEach((perm) => {
        permissions.add(perm.name);     // Ex: "categories.create"
      });
    });

    // Este objeto sera acessivel como req.user em controllers e guards
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      roles: user.roles || [],                    // Array de objetos Role
      permissions: Array.from(permissions),        // Array de strings ["categories.create", ...]
    };
  }
}
```

#### Service

Crie `src/auth/auth.service.ts`:

```typescript
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,  // Para criar/buscar usuarios
    private readonly jwtService: JwtService,       // Para gerar tokens JWT
  ) {}

  /**
   * Registra um novo usuario.
   * Delega a criacao para UsersService (que faz o hash da senha).
   */
  async register(dto: RegisterDto) {
    const user = await this.usersService.create({
      name: dto.name,
      email: dto.email,
      password: dto.password,
    });
    return { id: user.id, name: user.name, email: user.email, roles: user.roles || [] };
  }

  /**
   * Autentica o usuario e retorna um JWT.
   *
   * FLUXO:
   * 1. Busca usuario por email (incluindo password e permissions)
   * 2. Se nao existe -> 401 Unauthorized (mensagem generica por seguranca)
   * 3. Se esta desativado -> 401 Unauthorized
   * 4. Compara a senha enviada com o hash armazenado via bcrypt.compare()
   * 5. Se invalida -> 401 Unauthorized
   * 6. Gera JWT com payload { sub: userId, email }
   * 7. Retorna o token para o frontend armazenar
   *
   * NOTA DE SEGURANCA:
   * A mensagem "Invalid credentials" eh GENERICA de proposito.
   * Nunca diga "Email nao encontrado" ou "Senha incorreta" separadamente,
   * pois isso permite enumerar emails validos.
   */
  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmailWithPermissions(dto.email);
    if (!user) throw new UnauthorizedException('Invalid credentials');
    if (!user.isActive) throw new UnauthorizedException('Account is deactivated');

    // bcrypt.compare() compara a senha em texto puro com o hash armazenado
    const passwordValid = await bcrypt.compare(dto.password, user.password);
    if (!passwordValid) throw new UnauthorizedException('Invalid credentials');

    // Payload do JWT — informacoes minimas para identificar o usuario
    const payload = { sub: user.id, email: user.email };

    // jwtService.sign() gera o token assinado (header.payload.signature)
    return { accessToken: this.jwtService.sign(payload) };
  }

  /**
   * Retorna o perfil do usuario logado com roles e permissions.
   * Chamado pela rota GET /auth/profile.
   */
  async getProfile(userId: string) {
    const user = await this.usersService.findOne(userId);

    // Flatten das permissions de todas as roles
    const permissions = new Set<string>();
    user.roles?.forEach((role) => {
      role.permissions?.forEach((perm) => permissions.add(perm.name));
    });

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      roles: user.roles?.map((r) => ({ id: r.id, name: r.name })) || [],
      permissions: Array.from(permissions),
    };
  }
}
```

#### Controller

Crie `src/auth/auth.controller.ts`:

```typescript
import { Controller, Post, Get, Body, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { Public } from '../common/decorators/public.decorator.js';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()                          // NAO exige JWT (rota publica)
  @Post('register')                  // POST /api/auth/register
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Public()                          // NAO exige JWT (rota publica)
  @Post('login')                     // POST /api/auth/login
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @ApiBearerAuth()                   // Mostra cadeado no Swagger
  @Get('profile')                    // GET /api/auth/profile
  getProfile(@Request() req: any) {
    // req.user eh preenchido pelo JwtStrategy.validate()
    return this.authService.getProfile(req.user.id);
  }
}
```

#### Module

Crie `src/auth/auth.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthService } from './auth.service.js';
import { AuthController } from './auth.controller.js';
import { JwtStrategy } from './strategies/jwt.strategy.js';
import { UsersModule } from '../users/users.module.js';

/**
 * Modulo de Autenticacao — configura JWT e Passport.
 *
 * JwtModule.register():
 * - secret: chave usada para ASSINAR e VERIFICAR tokens JWT
 * - signOptions.expiresIn: tempo de vida do token (1d = 24 horas)
 *
 * Providers inclui JwtStrategy:
 * - O NestJS registra automaticamente a strategy no Passport
 * - O JwtAuthGuard usa essa strategy para validar tokens
 */
@Module({
  imports: [
    UsersModule,           // Para usar UsersService (buscar usuarios no login/registro)
    PassportModule,        // Framework de autenticacao (registra strategies)
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'nestreact-jwt-secret',
      signOptions: { expiresIn: (process.env.JWT_EXPIRES_IN || '1d') as any },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],   // JwtStrategy eh registrada como provider
})
export class AuthModule {}
```

### 4.8 Guards globais (JWT + Roles)

Guards sao **middlewares de autorizacao** do NestJS. Eles interceptam requests ANTES dos controllers e decidem se a request pode prosseguir.

#### JwtAuthGuard

Crie `src/common/guards/jwt-auth.guard.ts`:

```typescript
import { ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator.js';

/**
 * JwtAuthGuard — Guard GLOBAL que valida JWT em TODA request.
 *
 * Registrado globalmente no AppModule via APP_GUARD, ou seja, nao precisa
 * adicionar @UseGuards(JwtAuthGuard) em cada controller manualmente.
 *
 * FLUXO:
 * 1. Intercepta toda request HTTP
 * 2. Verifica se a rota tem o decorator @Public()
 *    - Se sim: permite acesso SEM token (return true)
 *    - Se nao: delega para AuthGuard('jwt') que usa o JwtStrategy
 * 3. Se o token eh invalido/expirado/ausente -> 401 Unauthorized
 * 4. Se valido -> JwtStrategy.validate() eh chamado e preenche req.user
 *
 * SOBRE O Reflector:
 * O Reflector eh uma ferramenta do NestJS para ler metadados definidos por decorators.
 * getAllAndOverride verifica o metadado tanto no handler (metodo) quanto na classe (controller).
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }

  canActivate(context: ExecutionContext) {
    // Verifica se @Public() foi aplicado no metodo OU na classe
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),     // Verifica no metodo do controller
      context.getClass(),       // Verifica na classe do controller
    ]);

    if (isPublic) return true;   // Rotas @Public() passam direto sem JWT

    // Para rotas NAO publicas, delega a validacao para o Passport (JwtStrategy)
    return super.canActivate(context);
  }
}
```

#### RolesGuard

Crie `src/common/guards/roles.guard.ts`:

```typescript
import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator.js';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator.js';

/**
 * RolesGuard — Guard GLOBAL que verifica @Roles() e @Permissions().
 * Executado DEPOIS do JwtAuthGuard (a ordem depende da ordem no APP_GUARD).
 *
 * LOGICA:
 * 1. Se a rota NAO tem @Roles() nem @Permissions() -> PERMITE (qualquer autenticado)
 * 2. Se tem @Roles() -> verifica se o usuario tem pelo menos UMA das roles (OR)
 * 3. Se tem @Permissions() -> verifica se o usuario tem pelo menos UMA das permissions (OR)
 * 4. Se o usuario atende a qualquer criterio -> PERMITE
 * 5. Caso contrario -> NEGA (HTTP 403 Forbidden)
 *
 * EXEMPLO:
 *   @Roles('admin', 'manager')     -> Admin OU Manager pode acessar
 *   @Permissions('users.create')    -> Qualquer um com esta permission pode acessar
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // Le os metadados @Roles() e @Permissions() da rota atual
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // Se a rota nao exige nenhum role/permission, permite acesso
    // (basta estar autenticado, que o JwtAuthGuard ja garantiu)
    if (!requiredRoles && !requiredPermissions) return true;

    // Pega o usuario da request (preenchido pelo JwtStrategy.validate())
    const { user } = context.switchToHttp().getRequest();
    if (!user) return false;

    // Extrai nomes das roles e permissions do usuario logado
    const userRoleNames: string[] = user.roles?.map((r: any) => r.name) || [];
    const userPermissionNames: string[] = user.permissions || [];

    // Verifica roles: basta ter UMA das roles exigidas (logica OR)
    if (requiredRoles?.length) {
      if (requiredRoles.some((role) => userRoleNames.includes(role))) return true;
    }

    // Verifica permissions: basta ter UMA das permissions exigidas (logica OR)
    if (requiredPermissions?.length) {
      if (requiredPermissions.some((perm) => userPermissionNames.includes(perm))) return true;
    }

    return false;   // Nenhum criterio atendido -> 403 Forbidden
  }
}
```

**Fluxo completo de uma request autenticada (passo a passo):**

```
1. Browser envia: GET /api/users
   Headers: { Authorization: "Bearer eyJhbGciOi..." }

2. JwtAuthGuard.canActivate()
   - Verifica @Public() -> NÃO (rota /users nao tem @Public)
   - Chama Passport para validar o JWT

3. Passport decodifica o JWT
   - Verifica assinatura com JWT_SECRET
   - Verifica se nao expirou (exp claim)
   - Se invalido -> 401 Unauthorized

4. JwtStrategy.validate(payload)
   - Recebe { sub: "uuid", email: "admin@example.com" }
   - Busca usuario no banco com roles e permissions
   - Retorna objeto que vira req.user

5. RolesGuard.canActivate()
   - Le @Roles('admin') da rota
   - Verifica: req.user.roles inclui "admin"? SIM
   - Permite acesso

6. UsersController.findAll()
   - Chama UsersService.findAll()
   - Retorna lista paginada de usuarios
```

### 4.9 Modulo de Categories

#### Entity

Crie `src/categories/entities/category.entity.ts`:

```typescript
import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, UpdateDateColumn, OneToMany,
} from 'typeorm';
import { Product } from '../../products/entities/product.entity.js';

/**
 * Entidade Category — representa uma categoria de produtos.
 *
 * RELACAO: OneToMany com Product
 * - Uma categoria TEM muitos produtos
 * - A FK (categoryId) fica na tabela products, NAO aqui
 * - @OneToMany so define o lado inverso da relacao (para navegacao)
 */
@Entity('categories')
export class Category {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  name: string;                    // Ex: "Eletronicos"

  @Column({ type: 'text', nullable: true })
  description: string | null;      // Descricao longa (tipo TEXT = sem limite)

  @Column({ type: 'boolean', default: true })
  isActive: boolean;               // Categorias inativas nao aparecem no frontend

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Lado inverso da relacao ManyToOne definida em Product
  // (product) => product.category indica o campo que referencia esta entity
  @OneToMany(() => Product, (product) => product.category)
  products: Product[];             // Array de produtos desta categoria
}
```

Os DTOs, Service, Controller e Module seguem exatamente o mesmo padrao dos modulos anteriores. Filtros: `name` (ILIKE), `isActive`, `description` (ILIKE), `createdAtFrom`, `createdAtTo`.

### 4.10 Modulo de Products

#### Entity

Crie `src/products/entities/product.entity.ts`:

```typescript
import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn,
} from 'typeorm';
import { Category } from '../../categories/entities/category.entity.js';

/**
 * Entidade Product — representa um produto com preco e categoria.
 *
 * RELACAO: ManyToOne com Category
 * - Muitos produtos pertencem a UMA categoria
 * - @ManyToOne cria a FK na tabela products (coluna categoryId)
 * - @JoinColumn define o nome da coluna FK no banco
 *
 * SOBRE @Column('decimal'):
 * O tipo 'decimal' armazena valores monetarios com precisao exata.
 * precision: 10 = total de digitos | scale: 2 = casas decimais
 * Resultado: suporta valores de -99999999.99 a 99999999.99
 */
@Entity('products')
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;                   // Preco com 2 casas decimais (ex: 5999.99)

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ type: 'uuid' })
  categoryId: string;              // FK para a tabela categories

  // @ManyToOne define a relacao: muitos Products -> uma Category
  // @JoinColumn mapeia a coluna categoryId como FK
  @ManyToOne(() => Category, (category) => category.products)
  @JoinColumn({ name: 'categoryId' })
  category: Category;              // Objeto Category carregado via JOIN
}
```

Filtros do ProductService: `name` (ILIKE), `categoryId` (UUID exato), `isActive`, `priceMin`, `priceMax`, `createdAtFrom`, `createdAtTo`.

### 4.11 Modulo de Operations

#### Entity

Crie `src/operations/entities/operation.entity.ts`:

```typescript
import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, UpdateDateColumn,
} from 'typeorm';

/**
 * Entidade Operation — modulo mais simples, sem relacoes.
 * Serve como exemplo de CRUD basico e para demonstrar o controle de acesso.
 */
@Entity('operations')
export class Operation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 150 })
  name: string;

  @Column({ default: true })
  status: boolean;              // Ativa ou inativa

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

Modulo mais simples — sem relacoes. Segue o padrao CRUD dos demais.

### 4.12 Registrando tudo no AppModule

Crie `src/app.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_GUARD } from '@nestjs/core';
import { databaseConfig } from './config/database.config.js';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { CategoriesModule } from './categories/categories.module.js';
import { ProductsModule } from './products/products.module.js';
import { OperationsModule } from './operations/operations.module.js';
import { RolesModule } from './roles/roles.module.js';
import { PermissionsModule } from './permissions/permissions.module.js';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard.js';
import { RolesGuard } from './common/guards/roles.guard.js';

/**
 * AppModule — MODULO RAIZ da aplicacao.
 *
 * IMPORTS:
 * - ConfigModule.forRoot({ isGlobal: true })
 *   Carrega variaveis do .env e as disponibiliza globalmente via process.env
 *
 * - TypeOrmModule.forRoot(databaseConfig())
 *   Configura a conexao com o PostgreSQL (host, porta, credenciais, etc.)
 *
 * PROVIDERS (APP_GUARD):
 * - APP_GUARD registra guards GLOBALMENTE — eles se aplicam a TODAS as rotas
 * - A ORDEM importa: JwtAuthGuard roda PRIMEIRO, RolesGuard roda DEPOIS
 * - JwtAuthGuard: verifica JWT (ou @Public)
 * - RolesGuard: verifica @Roles() e @Permissions()
 *
 * Para liberar uma rota da autenticacao, use @Public() no controller.
 */
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),     // Carrega .env globalmente
    TypeOrmModule.forRoot(databaseConfig()),       // Configura conexao com Postgres
    AuthModule,          // Login, registro, JWT
    UsersModule,         // CRUD de usuarios
    CategoriesModule,    // CRUD de categorias
    ProductsModule,      // CRUD de produtos
    OperationsModule,    // CRUD de operacoes
    RolesModule,         // CRUD de roles
    PermissionsModule,   // CRUD de permissions
  ],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },   // Guard global 1: valida JWT
    { provide: APP_GUARD, useClass: RolesGuard },     // Guard global 2: verifica roles/permissions
  ],
})
export class AppModule {}
```

### 4.13 Seed do banco de dados

O seed popula o banco com dados iniciais para desenvolvimento e testes. Ele cria 24 permissions, 3 roles, 3 usuarios, 6 categorias e 6 produtos.

Crie `src/database/seed.ts`:

```typescript
import 'reflect-metadata';            // Necessario para decorators TypeORM funcionarem
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from '../users/entities/user.entity.js';
import { Category } from '../categories/entities/category.entity.js';
import { Product } from '../products/entities/product.entity.js';
import { Role } from '../roles/entities/role.entity.js';
import { Permission } from '../permissions/entities/permission.entity.js';

/**
 * DataSource standalone — conexao direta com o banco, SEM o NestJS.
 * Isso permite executar o seed como script independente (npm run seed).
 *
 * OPCOES IMPORTANTES:
 * - synchronize: true  -> Cria tabelas automaticamente baseado nas entities
 * - dropSchema: true   -> APAGA todas as tabelas antes de recriar (reset completo)
 *
 * CUIDADO: dropSchema: true DESTROI todos os dados! Use somente em desenvolvimento.
 */
const dataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'nestreact',
  entities: [User, Category, Product, Role, Permission],  // Lista TODAS as entities
  synchronize: true,       // Cria tabelas baseado nas entities
  dropSchema: true,        // APAGA tudo antes de recriar (CUIDADO!)
});

async function seed() {
  // Inicializa a conexao com o banco
  await dataSource.initialize();
  console.log('Database connected. Seeding...');

  // Obtem os repositorios para cada entity
  const permissionRepo = dataSource.getRepository(Permission);
  const roleRepo = dataSource.getRepository(Role);
  const userRepo = dataSource.getRepository(User);
  const categoryRepo = dataSource.getRepository(Category);
  const productRepo = dataSource.getRepository(Product);

  // ============================================
  // PASSO 1: Criar 24 permissions (6 modulos x 4 acoes)
  // ============================================
  // Cada modulo tem 4 acoes: view, create, edit, delete
  const permissionDefs = [
    { name: 'users.view', description: 'Visualizar usuarios' },
    { name: 'users.create', description: 'Criar usuarios' },
    { name: 'users.edit', description: 'Editar usuarios' },
    { name: 'users.delete', description: 'Excluir usuarios' },
    { name: 'categories.view', description: 'Visualizar categorias' },
    { name: 'categories.create', description: 'Criar categorias' },
    { name: 'categories.edit', description: 'Editar categorias' },
    { name: 'categories.delete', description: 'Excluir categorias' },
    { name: 'products.view', description: 'Visualizar produtos' },
    { name: 'products.create', description: 'Criar produtos' },
    { name: 'products.edit', description: 'Editar produtos' },
    { name: 'products.delete', description: 'Excluir produtos' },
    { name: 'operations.view', description: 'Visualizar operacoes' },
    { name: 'operations.create', description: 'Criar operacoes' },
    { name: 'operations.edit', description: 'Editar operacoes' },
    { name: 'operations.delete', description: 'Excluir operacoes' },
    { name: 'roles.view', description: 'Visualizar roles' },
    { name: 'roles.create', description: 'Criar roles' },
    { name: 'roles.edit', description: 'Editar roles' },
    { name: 'roles.delete', description: 'Excluir roles' },
    { name: 'permissions.view', description: 'Visualizar permissoes' },
    { name: 'permissions.create', description: 'Criar permissoes' },
    { name: 'permissions.edit', description: 'Editar permissoes' },
    { name: 'permissions.delete', description: 'Excluir permissoes' },
  ];

  // Cria e salva todas as 24 permissions de uma vez
  const permissions = await permissionRepo.save(
    permissionDefs.map((p) => permissionRepo.create(p)),
  );

  // Helper: filtra permissions por prefixo do modulo
  const getPermsByPrefix = (prefix: string) =>
    permissions.filter((p) => p.name.startsWith(prefix));

  // ============================================
  // PASSO 2: Criar 3 roles com permissions associadas
  // ============================================

  // ADMIN: acesso total (todas as 24 permissions)
  const adminRole = roleRepo.create({
    name: 'admin',
    description: 'Administrador com acesso total',
    permissions: permissions,                         // TODAS as 24 permissions
  });

  // MANAGER: acesso a categorias, produtos e operacoes (12 permissions)
  const managerRole = roleRepo.create({
    name: 'manager',
    description: 'Gerente com acesso a categorias, produtos e operacoes',
    permissions: [
      ...getPermsByPrefix('categories.'),    // 4 permissions de categorias
      ...getPermsByPrefix('products.'),      // 4 permissions de produtos
      ...getPermsByPrefix('operations.'),    // 4 permissions de operacoes
    ],
  });

  // USER: somente leitura (3 permissions de view)
  const userRole = roleRepo.create({
    name: 'user',
    description: 'Usuario com acesso somente leitura',
    permissions: permissions.filter((p) =>
      ['categories.view', 'products.view', 'operations.view'].includes(p.name),
    ),
  });

  // Salva as 3 roles (TypeORM tambem insere na tabela pivot role_permissions)
  const roles = await roleRepo.save([adminRole, managerRole, userRole]);

  // ============================================
  // PASSO 3: Criar 3 usuarios (senha: 123456 para todos)
  // ============================================
  const password = await bcrypt.hash('123456', 12);    // Hash da senha padrao

  await userRepo.save([
    userRepo.create({ name: 'Admin User', email: 'admin@example.com', password, roles: [roles[0]] }),
    userRepo.create({ name: 'Manager User', email: 'manager@example.com', password, roles: [roles[1]] }),
    userRepo.create({ name: 'Regular User', email: 'user@example.com', password, roles: [roles[2]] }),
  ]);

  // ============================================
  // PASSO 4: Criar categorias e produtos
  // ============================================
  const categories = await categoryRepo.save([
    categoryRepo.create({ name: 'Eletronicos', description: 'Dispositivos eletronicos' }),
    categoryRepo.create({ name: 'Roupas', description: 'Vestuario' }),
    categoryRepo.create({ name: 'Alimentos', description: 'Produtos alimenticios' }),
    categoryRepo.create({ name: 'Livros', description: 'Livros e materiais de leitura' }),
    categoryRepo.create({ name: 'Esportes', description: 'Equipamentos esportivos' }),
    categoryRepo.create({ name: 'Casa e Jardim', description: 'Produtos para casa', isActive: false }),
  ]);

  await productRepo.save([
    productRepo.create({ name: 'Smartphone Galaxy S24', price: 5999.99, categoryId: categories[0].id }),
    productRepo.create({ name: 'Notebook Dell XPS', price: 12499.90, categoryId: categories[0].id }),
    productRepo.create({ name: 'Camiseta Polo', price: 89.90, categoryId: categories[1].id }),
    productRepo.create({ name: 'Cafe Premium 500g', price: 34.90, categoryId: categories[2].id }),
    productRepo.create({ name: 'Clean Code', price: 79.90, categoryId: categories[3].id }),
    productRepo.create({ name: 'Bola de Futebol Nike', price: 129.90, categoryId: categories[4].id }),
  ]);

  console.log('Seed completed!');
  await dataSource.destroy();    // Fecha a conexao com o banco
}

// Executa o seed e trata erros
seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);     // Sai com codigo de erro
});
```

**Executar o seed:**

```bash
cd backend
npm run seed
```

### 4.14 Swagger (documentacao da API)

Crie `src/main.ts`:

```typescript
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';

/**
 * Funcao bootstrap — PONTO DE ENTRADA da aplicacao.
 *
 * CONFIGURACOES APLICADAS:
 * 1. setGlobalPrefix('api')  -> Todas as rotas ficam sob /api/...
 * 2. enableCors()            -> Permite chamadas do frontend (porta diferente)
 * 3. useGlobalPipes()        -> Valida e transforma dados automaticamente
 * 4. SwaggerModule.setup()   -> Gera documentacao interativa da API
 */
async function bootstrap() {
  // Cria a aplicacao NestJS a partir do modulo raiz
  const app = await NestFactory.create(AppModule);

  // Prefixo global: /api/users, /api/categories, /api/auth/login, etc.
  app.setGlobalPrefix('api');

  // CORS: permite que o frontend (porta 5173) chame a API (porta 3000)
  // Sem CORS, o browser bloquearia as requests por seguranca (Same-Origin Policy)
  app.enableCors();

  // ValidationPipe GLOBAL: aplica validacao de DTOs em TODAS as rotas
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,      // Remove campos NAO declarados no DTO (protecao contra campos extras)
      transform: true,      // Transforma tipos automaticamente (ex: string "1" -> number 1)
      transformOptions: { enableImplicitConversion: false },  // Exige @Type() explicito para conversoes
    }),
  );

  // Swagger: gera documentacao interativa da API
  // Acessivel em http://localhost:3000/docs
  const config = new DocumentBuilder()
    .setTitle('NestReact API')
    .setDescription('ACL + Categories + Products API')
    .setVersion('1.0')
    .addBearerAuth()           // Adiciona botao "Authorize" para testar com JWT
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);   // Monta em /docs (sem prefixo /api)

  // Inicia o servidor HTTP na porta definida (default: 3000)
  // '0.0.0.0' e obrigatorio para funcionar dentro de containers Docker
  await app.listen(process.env.PORT ?? 3000, '0.0.0.0');
}
bootstrap();
```

> **Sobre `'0.0.0.0'` no `app.listen()`**: Assim como o Vite, o NestJS precisa escutar em `0.0.0.0` dentro do Docker. Sem esse parametro, o Express (usado internamente pelo NestJS) escuta apenas em `127.0.0.1`, tornando a API inacessivel fora do container — mesmo com port mapping configurado no `docker-compose.yml`.

Acesse a documentacao em: **http://localhost:3000/docs**

---

### Checkpoint 2: Testando o backend

O backend esta completo! Vamos subi-lo junto com o PostgreSQL e verificar que tudo funciona.

```bash
# Sobe postgres + backend (sem o frontend por enquanto)
docker compose up --build postgres backend

# Aguarde ate ver nos logs:
#   backend-1  | Nest application successfully started
```

Em outro terminal, popule o banco com dados iniciais:

```bash
docker compose exec backend npx tsx src/database/seed.ts
# Esperado: "Seed completed!" (ou mensagem similar de sucesso)
```

Agora teste o login:

```bash
curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"123456"}'

# Esperado: {"accessToken":"eyJhbGciOi..."}
```

Se recebeu o `accessToken`, o backend esta 100% funcional! Teste tambem:

| Verificacao | Comando / URL | Resultado esperado |
|-------------|--------------|-------------------|
| Swagger | Abra http://localhost:3000/docs no browser | Interface interativa da API |
| Listar usuarios (com token) | `curl -H "Authorization: Bearer <token>" http://localhost:3000/api/users` | Lista com 3+ usuarios |
| Rota publica | `curl http://localhost:3000/api/auth/login -X POST -H "Content-Type: application/json" -d '{"email":"x","password":"x"}'` | `{"message":["email must be an email"]}` (validacao funciona) |

**Credenciais de teste** (criadas pelo seed):

| Email | Senha | Role | Acesso |
|-------|-------|------|--------|
| `admin@example.com` | `123456` | admin | **Acesso total** — todas as 24 permissions |
| `manager@example.com` | `123456` | manager | Categorias + Produtos + Operacoes (CRUD) |
| `user@example.com` | `123456` | user | **Somente leitura** — view de 3 modulos |

Mantenha os containers rodando e vamos construir o frontend!

---

## 5. Frontend - React + Vite + MUI

### 5.1 Criando o projeto

```bash
# Na raiz do projeto (ao lado de backend/)
npm create vite@latest frontend -- --template react-ts

cd frontend

# Instalar dependencias
# @mui/material        -> Componentes UI (Button, TextField, AppBar, DataGrid, etc.)
# @emotion/react       -> Engine CSS-in-JS usada pelo MUI
# @emotion/styled      -> Suporte a styled() do MUI
# @mui/icons-material  -> Icones Material Design (DashboardIcon, CategoryIcon, etc.)
# @mui/x-data-grid     -> Tabela avancada com paginacao, ordenacao e filtros
# @mui/x-date-pickers  -> Componentes de seletor de data (DatePicker)
# axios                -> Cliente HTTP para chamar a API
# dayjs                -> Biblioteca de datas leve (usada pelo DatePicker)
# react-router-dom     -> Roteamento SPA (Routes, Route, Navigate, Outlet)
npm install @mui/material @emotion/react @emotion/styled \
  @mui/icons-material @mui/x-data-grid @mui/x-date-pickers \
  axios dayjs react-router-dom
```

**Dockerfile do frontend** (`frontend/Dockerfile`):

```dockerfile
FROM node:20-alpine          # Imagem base
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]   # Expoe para acesso externo ao container
```

**vite.config.ts**:

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],        // Plugin React com suporte a JSX e Fast Refresh (HMR)
  server: {
    host: '0.0.0.0',         // Aceita conexoes de qualquer IP (necessario para Docker)
    port: 5173,              // Porta do dev server
    watch: {
      usePolling: true,      // Necessario para Docker volumes (WSL2 nao suporta inotify)
    },
  },
})
```

> **Sobre `host: '0.0.0.0'`**: Dentro de um container Docker, o servidor precisa escutar em todas as interfaces de rede (0.0.0.0) para ser acessivel via port mapping. Se usasse `localhost` (padrao), o servidor so aceitaria conexoes de dentro do container.

> **Sobre `watch.usePolling`**: O Vite usa `inotify` do Linux para detectar mudancas em arquivos. Em Docker com volumes montados do host (especialmente no WSL2), o `inotify` nao funciona corretamente. O `usePolling` faz o Vite verificar periodicamente se os arquivos mudaram, garantindo que o hot-reload funcione.

### 5.2 Configuracao do Axios

Crie `src/api/axios.ts`:

```typescript
import axios from 'axios';

/**
 * Instancia customizada do Axios com configuracoes compartilhadas.
 *
 * baseURL: URL base da API. Todas as chamadas usam caminhos relativos.
 *   axios.get('/categories')  ->  GET http://localhost:3000/api/categories
 *
 * O import.meta.env.VITE_API_URL le a variavel de ambiente do Vite.
 * Se nao existir, usa fallback baseado no hostname do browser.
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || `http://${window.location.hostname}:3000/api`,
});

/**
 * INTERCEPTOR DE REQUEST — executado ANTES de cada chamada HTTP.
 *
 * FUNCAO: Adiciona o token JWT no header Authorization automaticamente.
 * Sem isso, voce teria que passar o header manualmente em CADA chamada.
 *
 * FLUXO:
 * 1. Le o token do localStorage (salvo no login)
 * 2. Se existe, adiciona: Authorization: Bearer eyJhbGciOi...
 * 3. O backend extrai esse token via ExtractJwt.fromAuthHeaderAsBearerToken()
 */
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * INTERCEPTOR DE RESPONSE — executado APOS receber a resposta HTTP.
 *
 * FUNCAO: Trata erros 401 (Unauthorized) globalmente.
 * Se a API retorna 401, significa que o token expirou ou eh invalido.
 *
 * FLUXO:
 * 1. Resposta OK -> passa direto (retorna response)
 * 2. Erro 401 -> remove token do localStorage e redireciona para /login
 * 3. Outros erros -> propaga o erro normalmente (para ser tratado no catch)
 */
api.interceptors.response.use(
  (response) => response,                     // Sucesso: retorna normalmente
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');        // Remove token invalido/expirado
      window.location.href = '/login';         // Redireciona para login
    }
    return Promise.reject(error);              // Propaga o erro
  },
);

export default api;
```

### 5.3 Types (tipagens)

Crie `src/types/common.types.ts`:

```typescript
/**
 * Tipo generico para respostas paginadas da API.
 * Espelha exatamente o PaginatedResult do backend.
 *
 * O generico <T> eh substituido pelo tipo real:
 *   PaginatedResponse<Category>  -> { data: Category[], total: number, ... }
 *   PaginatedResponse<Product>   -> { data: Product[], total: number, ... }
 */
export interface PaginatedResponse<T> {
  data: T[];           // Itens da pagina atual
  total: number;       // Total de registros
  page: number;        // Pagina atual
  limit: number;       // Itens por pagina
  totalPages: number;  // Total de paginas
}
```

Crie `src/types/auth.types.ts`:

```typescript
// Representa uma role simplificada (so id e nome)
export interface UserRole {
  id: string;
  name: string;     // Ex: "admin", "manager", "user"
}

// Dados do usuario logado (retornado por GET /auth/profile)
export interface User {
  id: string;
  email: string;
  name: string;
  roles: UserRole[];          // Roles do usuario (ex: [{ id: "...", name: "admin" }])
  permissions: string[];      // Permissions flatten (ex: ["users.create", "users.view"])
  isActive?: boolean;
}

// Body para POST /auth/login
export interface LoginRequest {
  email: string;
  password: string;
}

// Body para POST /auth/register
export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

// Resposta do POST /auth/login
export interface AuthResponse {
  accessToken: string;        // Token JWT para usar em requests subsequentes
  user: User;
}
```

Os demais types seguem o mesmo padrao. Crie arquivos em `src/types/` para cada modulo (`user.types.ts`, `role.types.ts`, `permission.types.ts`, `category.types.ts`, `product.types.ts`, `operation.types.ts`).

### 5.4 API Services

Cada modulo tem um arquivo em `src/api/` que encapsula as chamadas HTTP.

Exemplo — `src/api/auth.api.ts`:

```typescript
import api from './axios';
import type { LoginRequest, RegisterRequest, AuthResponse, User } from '../types/auth.types';

/**
 * API Service de autenticacao.
 *
 * PADRAO: Cada metodo retorna uma Promise com os dados ja extraidos (r.data).
 * Isso simplifica o uso nos componentes:
 *   const token = await authApi.login({ email, password });
 * ao inves de:
 *   const response = await api.post('/auth/login', { email, password });
 *   const token = response.data;
 */
export const authApi = {
  // POST /api/auth/login -> retorna { accessToken: "..." }
  login: (data: LoginRequest) =>
    api.post<AuthResponse>('/auth/login', data).then((r) => r.data),

  // POST /api/auth/register -> retorna { id, name, email }
  register: (data: RegisterRequest) =>
    api.post<User>('/auth/register', data).then((r) => r.data),

  // GET /api/auth/profile -> retorna { id, name, email, roles, permissions }
  getProfile: () =>
    api.get<User>('/auth/profile').then((r) => r.data),
};
```

Crie da mesma forma para cada modulo: `categories.api.ts`, `products.api.ts`, `operations.api.ts`, `users.api.ts`, `roles.api.ts`, `permissions.api.ts`. Todos seguem o padrao:

```typescript
import api from './axios';
import type { /* tipos */ } from '../types/xxx.types';
import type { PaginatedResponse } from '../types/common.types';

/**
 * Padrao CRUD para todos os API services.
 * Cada metodo corresponde a um endpoint do backend.
 */
export const xxxApi = {
  // GET /api/xxx?page=1&limit=10&name=filtro
  getAll: (params: Record<string, any>) =>
    api.get<PaginatedResponse<Xxx>>('/xxx', { params }).then((r) => r.data),

  // GET /api/xxx/:id
  getById: (id: string) =>
    api.get<Xxx>(`/xxx/${id}`).then((r) => r.data),

  // POST /api/xxx  Body: { name: "...", ... }
  create: (data: CreateXxxRequest) =>
    api.post<Xxx>('/xxx', data).then((r) => r.data),

  // PATCH /api/xxx/:id  Body: { name: "..." }
  update: (id: string, data: UpdateXxxRequest) =>
    api.patch<Xxx>(`/xxx/${id}`, data).then((r) => r.data),

  // DELETE /api/xxx/:id
  delete: (id: string) =>
    api.delete(`/xxx/${id}`).then((r) => r.data),
};
```

### 5.5 Contexts (Auth e Theme)

#### AuthContext

Crie `src/contexts/AuthContext.tsx`:

```typescript
import { createContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { authApi } from '../api/auth.api';
import type { User } from '../types/auth.types';

/**
 * Interface que define TUDO que o AuthContext disponibiliza.
 * Qualquer componente que usar useAuth() tera acesso a esses valores e funcoes.
 */
interface AuthContextType {
  user: User | null;               // Dados do usuario logado (ou null se deslogado)
  token: string | null;            // Token JWT atual
  isAuthenticated: boolean;        // true se ha usuario logado
  isLoading: boolean;              // true durante login/carregamento do perfil
  login: (email: string, password: string) => Promise<void>;     // Funcao de login
  register: (name: string, email: string, password: string) => Promise<void>;  // Funcao de registro
  logout: () => void;              // Funcao de logout
  hasRole: (roles: string[]) => boolean;          // Verifica se tem alguma das roles
  hasPermission: (permission: string) => boolean; // Verifica se tem uma permission
}

// Cria o contexto (null! eh um truque TypeScript para o valor inicial)
export const AuthContext = createContext<AuthContextType>(null!);

/**
 * AuthProvider — componente que envolve toda a aplicacao e gerencia o estado de autenticacao.
 *
 * RESPONSABILIDADES:
 * 1. Armazena o usuario logado e o token JWT
 * 2. Ao montar, verifica se ha token salvo no localStorage e carrega o perfil
 * 3. Fornece funcoes de login, registro e logout
 * 4. Fornece helpers hasRole() e hasPermission() para controle de acesso no frontend
 *
 * CICLO DE VIDA:
 * 1. App inicia -> AuthProvider monta
 * 2. Le token do localStorage
 * 3. Se tem token -> chama GET /auth/profile para validar e carregar o usuario
 * 4. Se o token expirou -> o interceptor do Axios redireciona para /login
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  // Inicializa o token lendo do localStorage (persiste entre recarregamentos)
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));
  const [isLoading, setIsLoading] = useState(true);   // Começa true ate carregar o perfil

  // useCallback garante que a funcao nao eh recriada a cada render
  const logout = useCallback(() => {
    localStorage.removeItem('token');    // Remove o token persistido
    setToken(null);
    setUser(null);
  }, []);

  // useEffect roda UMA vez ao montar o componente
  // Se ha token salvo, valida chamando a API de perfil
  useEffect(() => {
    if (token) {
      authApi.getProfile()
        .then(setUser)          // Token valido -> salva o usuario
        .catch(() => logout())  // Token invalido/expirado -> faz logout
        .finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);      // Sem token -> nao esta logado, para de carregar
    }
  }, []);

  /**
   * Funcao de login:
   * 1. Chama POST /auth/login com email e senha
   * 2. Recebe o JWT (accessToken)
   * 3. Salva o token no localStorage (persiste entre recarregamentos)
   * 4. Chama GET /auth/profile para carregar dados do usuario (roles, permissions)
   */
  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await authApi.login({ email, password });
      localStorage.setItem('token', res.accessToken);    // Persiste o token
      setToken(res.accessToken);
      const userProfile = await authApi.getProfile();     // Carrega perfil completo
      setUser(userProfile);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string) => {
    await authApi.register({ name, email, password });
    // Nao faz login automatico — redireciona para a pagina de login
  };

  /**
   * Verifica se o usuario logado tem pelo menos UMA das roles especificadas.
   * Usado no Sidebar para mostrar/ocultar menus de admin.
   *
   * EXEMPLO:
   *   hasRole(['admin', 'manager'])  -> true se o usuario eh admin OU manager
   */
  const hasRole = (roles: string[]) => {
    if (!user) return false;
    return user.roles?.some((r) => roles.includes(r.name)) || false;
  };

  /**
   * Verifica se o usuario logado tem uma permission especifica.
   *
   * EXEMPLO:
   *   hasPermission('categories.create')  -> true se pode criar categorias
   */
  const hasPermission = (permission: string) => {
    if (!user) return false;
    return user.permissions?.includes(permission) || false;
  };

  return (
    <AuthContext.Provider
      value={{ user, token, isAuthenticated: !!user, isLoading, login, register, logout, hasRole, hasPermission }}
    >
      {children}
    </AuthContext.Provider>
  );
}
```

#### ThemeContext (Dark/Light Mode)

Crie `src/contexts/ThemeContext.tsx`:

```typescript
import { createContext, useState, useMemo, useCallback, type ReactNode, useContext } from 'react';
import { ThemeProvider as MuiThemeProvider, createTheme, CssBaseline } from '@mui/material';

/**
 * ThemeContext — gerencia o toggle entre dark mode e light mode.
 *
 * COMO FUNCIONA:
 * 1. Armazena o modo atual ('light' | 'dark') no estado React
 * 2. Persiste a preferencia no localStorage (sobrevive a reloads)
 * 3. Cria dinamicamente um theme do MUI com createTheme()
 * 4. Envolve a aplicacao com MuiThemeProvider para aplicar as cores
 * 5. CssBaseline normaliza os estilos CSS base (reset) de acordo com o tema
 *
 * O useMemo garante que o theme so eh recriado quando o mode muda,
 * evitando re-renders desnecessarios em toda a arvore de componentes.
 */

type ThemeMode = 'light' | 'dark';

interface ThemeContextType {
  mode: ThemeMode;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType>(null!);

/** Hook para acessar o ThemeContext — uso: const { mode, toggleTheme } = useTheme(); */
export const useTheme = () => useContext(ThemeContext);

export function ThemeProvider({ children }: { children: ReactNode }) {
  /**
   * Inicializa o mode lendo do localStorage.
   * Se nao houver preferencia salva, usa 'light' como padrao.
   * O lazy initializer (() => ...) evita ler o localStorage a cada render.
   */
  const [mode, setMode] = useState<ThemeMode>(
    () => (localStorage.getItem('themeMode') as ThemeMode) || 'light'
  );

  /**
   * Alterna entre light e dark mode.
   * Salva a nova preferencia no localStorage para persistir entre reloads.
   */
  const toggleTheme = useCallback(() => {
    setMode((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      localStorage.setItem('themeMode', next);
      return next;
    });
  }, []);

  /**
   * Cria o theme do MUI dinamicamente.
   * useMemo evita recriar o theme se o mode nao mudou.
   * Voce pode customizar cores, tipografia, etc. dentro do createTheme.
   */
  const theme = useMemo(() => createTheme({
    palette: {
      mode,    // 'light' ou 'dark' — MUI ajusta todas as cores automaticamente
    },
  }), [mode]);

  return (
    <ThemeContext.Provider value={{ mode, toggleTheme }}>
      <MuiThemeProvider theme={theme}>
        {/* CssBaseline aplica reset CSS e cores de fundo baseadas no tema */}
        <CssBaseline />
        {children}
      </MuiThemeProvider>
    </ThemeContext.Provider>
  );
}
```

> **Conceito**: O `createTheme({ palette: { mode } })` do MUI ajusta automaticamente TODAS as cores dos componentes (backgrounds, textos, borders) para dark ou light mode. Voce nao precisa mudar CSS manualmente — basta alternar o `mode`.

> **Integracao**: O Header.tsx ja importa `useTheme()` deste contexto e renderiza um `IconButton` com toggle dark/light mode. Veja o codigo completo do Header na secao 5.8 abaixo.

### 5.6 Hooks customizados

#### `useAuth`

Crie `src/hooks/useAuth.ts`:

```typescript
import { useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';

/**
 * Hook customizado que simplifica o acesso ao AuthContext.
 *
 * SEM o hook: const { user, hasRole } = useContext(AuthContext);
 * COM o hook: const { user, hasRole } = useAuth();
 *
 * Vantagem: se mudar a implementacao do contexto, so precisa alterar aqui.
 */
export const useAuth = () => useContext(AuthContext);
```

#### `useServerDataGrid`

Crie `src/hooks/useServerDataGrid.ts`:

```typescript
import { useState, useEffect, useCallback } from 'react';
import type { GridPaginationModel, GridSortModel } from '@mui/x-data-grid';
import type { PaginatedResponse } from '../types/common.types';

interface UseServerDataGridOptions<TFilter> {
  fetchFn: (params: Record<string, any>) => Promise<PaginatedResponse<any>>;
  initialFilters: TFilter;          // Valores iniciais dos filtros (ex: { name: '', isActive: '' })
  defaultPageSize?: number;         // Itens por pagina (default: 10)
}

/**
 * Hook que conecta o DataGrid do MUI com a API paginada do backend.
 *
 * O QUE ELE FAZ:
 * 1. Gerencia estado de paginacao, ordenacao e filtros
 * 2. Chama a API automaticamente quando qualquer estado muda
 * 3. Retorna dados formatados para o DataGrid
 *
 * EXEMPLO DE USO:
 *   const {
 *     rows, rowCount, loading,
 *     paginationModel, setPaginationModel,
 *     sortModel, setSortModel,
 *     filters, setFilters, resetFilters, refetch
 *   } = useServerDataGrid({
 *     fetchFn: categoriesApi.getAll,
 *     initialFilters: { name: '', isActive: '' },
 *   });
 *
 *   <DataGrid
 *     rows={rows}
 *     rowCount={rowCount}
 *     loading={loading}
 *     paginationModel={paginationModel}
 *     onPaginationModelChange={setPaginationModel}
 *     sortModel={sortModel}
 *     onSortModelChange={setSortModel}
 *     paginationMode="server"       // Paginacao controlada pelo servidor
 *     sortingMode="server"          // Ordenacao controlada pelo servidor
 *   />
 *
 * SERVER-SIDE vs CLIENT-SIDE:
 * - Client-side: carrega TODOS os dados e pagina/ordena no browser (ruim para muitos dados)
 * - Server-side: o backend retorna apenas a pagina solicitada (escalavel)
 */
export function useServerDataGrid<TFilter extends Record<string, any>>({
  fetchFn, initialFilters, defaultPageSize = 10,
}: UseServerDataGridOptions<TFilter>) {
  const [rows, setRows] = useState<any[]>([]);           // Dados da pagina atual
  const [rowCount, setRowCount] = useState(0);           // Total de registros
  const [loading, setLoading] = useState(false);         // Estado de carregamento
  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({
    page: 0, pageSize: defaultPageSize,                  // MUI usa base 0 (pagina 0 = primeira)
  });
  const [sortModel, setSortModel] = useState<GridSortModel>([]);   // Ordenacao ativa
  const [filters, setFilters] = useState<TFilter>(initialFilters); // Filtros ativos

  /**
   * Funcao que chama a API com todos os parametros atuais.
   * useCallback garante que a funcao so eh recriada quando as dependencias mudam.
   */
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const sortBy = sortModel[0]?.field || 'createdAt';
      const sortOrder = (sortModel[0]?.sort?.toUpperCase() as 'ASC' | 'DESC') || 'DESC';

      // Remove filtros vazios para nao enviar parametros desnecessarios
      const cleanFilters: Record<string, any> = {};
      for (const [key, value] of Object.entries(filters)) {
        if (value !== '' && value !== undefined && value !== null) {
          cleanFilters[key] = value;
        }
      }

      const result = await fetchFn({
        page: paginationModel.page + 1,     // MUI usa base 0, API usa base 1 (+1)
        limit: paginationModel.pageSize,
        sortBy, sortOrder,
        ...cleanFilters,                     // Spread dos filtros limpos
      });

      setRows(result.data);
      setRowCount(result.total);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  }, [fetchFn, paginationModel, sortModel, filters]);

  // Re-executa fetchData sempre que paginacao, ordenacao ou filtros mudam
  useEffect(() => { fetchData(); }, [fetchData]);

  return {
    rows, rowCount, loading,
    paginationModel, setPaginationModel,     // Para o DataGrid controlar paginacao
    sortModel, setSortModel,                 // Para o DataGrid controlar ordenacao
    filters, setFilters,                     // Para os campos de filtro
    resetFilters: () => setFilters(initialFilters),  // Limpa todos os filtros
    refetch: fetchData,                      // Recarrega manualmente (apos criar/editar/deletar)
  };
}
```

### 5.7 Guards de rota

#### PrivateRoute

Crie `src/components/Guards/PrivateRoute.tsx`:

```typescript
import { Navigate, Outlet } from 'react-router-dom';
import { CircularProgress, Box } from '@mui/material';
import { useAuth } from '../../hooks/useAuth';

/**
 * Guard de rota que protege paginas autenticadas.
 *
 * COMO FUNCIONA:
 * 1. Se isLoading (carregando perfil) -> mostra spinner
 * 2. Se autenticado -> renderiza <Outlet /> (conteudo da rota filha)
 * 3. Se NAO autenticado -> redireciona para /login
 *
 * USO NO ROUTER (App.tsx):
 *   <Route element={<PrivateRoute />}>       // Guard
 *     <Route path="/" element={<Dashboard />} />  // Rota protegida
 *   </Route>
 *
 * <Outlet /> eh um conceito do React Router que renderiza a rota filha correspondente.
 */
export default function PrivateRoute() {
  const { isAuthenticated, isLoading } = useAuth();

  // Enquanto verifica o token, mostra loading (evita flash de redirect)
  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
      </Box>
    );
  }

  // Se logado -> mostra conteudo | Se nao -> redireciona para login
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
}
```

#### RoleRoute

Crie `src/components/Guards/RoleRoute.tsx`:

```typescript
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

interface RoleRouteProps {
  roles: string[];     // Roles permitidas (ex: ['admin', 'manager'])
}

/**
 * Guard de rota que protege paginas por ROLE.
 * Usado DENTRO do PrivateRoute (o usuario ja esta autenticado).
 *
 * USO:
 *   <Route element={<RoleRoute roles={['admin']} />}>
 *     <Route path="/users" element={<UsersList />} />  // So admin ve
 *   </Route>
 */
export default function RoleRoute({ roles }: RoleRouteProps) {
  const { hasRole } = useAuth();
  return hasRole(roles) ? <Outlet /> : <Navigate to="/" replace />;
}
```

### 5.8 Layout (Header, Sidebar, MainLayout)

#### MainLayout

Crie `src/components/Layout/MainLayout.tsx`:

```typescript
import { Box, Toolbar } from '@mui/material';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import Sidebar from './Sidebar';

/**
 * Layout principal da aplicacao — estrutura visual que envolve todas as paginas.
 *
 * ESTRUTURA:
 * ┌──────────────────────────────────────────────┐
 * │                  HEADER (AppBar)              │ <- Fixo no topo
 * ├──────────┬───────────────────────────────────┤
 * │          │                                    │
 * │ SIDEBAR  │         CONTEUDO                   │ <- <Outlet /> renderiza a pagina
 * │ (240px)  │         (flexGrow: 1)              │    correspondente a rota
 * │          │                                    │
 * └──────────┴───────────────────────────────────┘
 *
 * <Toolbar /> vazio: cria um espacamento para compensar a altura do Header fixo.
 */
export default function MainLayout() {
  return (
    <Box sx={{ display: 'flex' }}>
      <Header />
      <Sidebar />
      <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
        <Toolbar />       {/* Espacamento para compensar Header fixo */}
        <Outlet />        {/* Aqui renderiza a pagina da rota atual */}
      </Box>
    </Box>
  );
}
```

#### Header

Crie `src/components/Layout/Header.tsx`:

```typescript
import { AppBar, Toolbar, Typography, IconButton, Box, Button } from '@mui/material';
import { Logout as LogoutIcon, DarkMode, LightMode } from '@mui/icons-material';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../contexts/ThemeContext';

/**
 * Header — barra superior fixa da aplicacao (AppBar do MUI).
 *
 * FUNCIONALIDADES:
 * 1. Exibe o titulo da aplicacao no lado esquerdo
 * 2. Mostra o nome do usuario logado
 * 3. Botao de toggle dark/light mode (usa ThemeContext)
 * 4. Botao de logout no lado direito
 *
 * O zIndex alto (drawer + 1) garante que o Header fique ACIMA do Sidebar.
 * Isso eh necessario porque o Sidebar tem variant="permanent" (sempre visivel).
 */
export default function Header() {
  const { user, logout } = useAuth();
  const { mode, toggleTheme } = useTheme();

  return (
    <AppBar
      position="fixed"
      sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}  // Acima do Sidebar
    >
      <Toolbar>
        {/* Titulo da aplicacao */}
        <Typography variant="h6" noWrap sx={{ flexGrow: 1 }}>
          NestReact Admin
        </Typography>

        {/* Informacoes e acoes do usuario */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {/* Nome do usuario logado */}
          <Typography variant="body2">
            {user?.name}
          </Typography>

          {/* Toggle dark/light mode */}
          <IconButton color="inherit" onClick={toggleTheme}>
            {mode === 'dark' ? <LightMode /> : <DarkMode />}
          </IconButton>

          {/* Botao de logout */}
          <Button
            color="inherit"
            startIcon={<LogoutIcon />}
            onClick={logout}
          >
            Sair
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
```

> **Nota**: O toggle de tema usa o `useTheme()` do ThemeContext (criado anteriormente). Ao clicar no icone, alterna entre dark/light mode e salva a preferencia no `localStorage`.

#### Sidebar

Crie `src/components/Layout/Sidebar.tsx`:

```typescript
import {
  Drawer, List, ListItemButton, ListItemIcon, ListItemText, Toolbar, Divider,
} from '@mui/material';
import {
  Dashboard as DashboardIcon, Category as CategoryIcon,
  Inventory as ProductIcon, People as PeopleIcon,
  Build as OperationIcon, Security as RolesIcon, VpnKey as PermissionsIcon,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

const DRAWER_WIDTH = 240;   // Largura fixa do sidebar

/**
 * Sidebar — menu lateral de navegacao.
 *
 * FUNCIONALIDADES:
 * 1. Mostra itens de menu baseados nas roles do usuario
 * 2. Destaca o item ativo (baseado na URL atual)
 * 3. Menus de admin (Users, Roles, Permissions) so aparecem para role "admin"
 *
 * variant="permanent" faz o Drawer ficar sempre visivel (sem toggle).
 */
export default function Sidebar() {
  const navigate = useNavigate();       // Hook para navegar programaticamente
  const location = useLocation();       // Hook para saber a URL atual
  const { hasRole } = useAuth();

  // Menus visiveis para TODOS os usuarios autenticados
  const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/' },
    { text: 'Categorias', icon: <CategoryIcon />, path: '/categories' },
    { text: 'Produtos', icon: <ProductIcon />, path: '/products' },
    { text: 'Operacoes', icon: <OperationIcon />, path: '/operations' },
  ];

  // Menus CONDICIONAIS — so aparecem para admin
  if (hasRole(['admin'])) {
    menuItems.push(
      { text: 'Usuarios', icon: <PeopleIcon />, path: '/users' },
      { text: 'Roles', icon: <RolesIcon />, path: '/roles' },
      { text: 'Permissoes', icon: <PermissionsIcon />, path: '/permissions' },
    );
  }

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: DRAWER_WIDTH, flexShrink: 0,
        '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' },
      }}
    >
      <Toolbar />    {/* Espacamento para alinhar com o Header */}
      <Divider />
      <List>
        {menuItems.map((item) => (
          <ListItemButton
            key={item.path}
            selected={location.pathname === item.path}     // Destaca item ativo
            onClick={() => navigate(item.path)}            // Navega ao clicar
          >
            <ListItemIcon>{item.icon}</ListItemIcon>
            <ListItemText primary={item.text} />
          </ListItemButton>
        ))}
      </List>
    </Drawer>
  );
}
```

### 5.9 Dashboard

Crie `src/pages/Dashboard.tsx`:

```typescript
import { Typography, Box, Paper, Grid } from '@mui/material';
import {
  Category as CategoryIcon, Inventory as ProductIcon,
  Build as OperationIcon, People as PeopleIcon,
} from '@mui/icons-material';
import { useAuth } from '../hooks/useAuth';

/**
 * Dashboard — pagina inicial apos login.
 *
 * Mostra um resumo visual com cards de acesso rapido a cada modulo.
 * O conteudo varia conforme a role do usuario:
 * - admin: ve todos os cards (incluindo Users, Roles, Permissions)
 * - manager/user: ve apenas Categories, Products, Operations
 *
 * Esta eh uma versao basica. Em producao, voce pode adicionar:
 * - Contadores reais (total de produtos, categorias, etc.) via API
 * - Graficos com bibliotecas como Chart.js ou Recharts
 * - Atividades recentes
 */
export default function Dashboard() {
  const { user, hasRole } = useAuth();

  // Cards visiveis para todos os usuarios autenticados
  const cards = [
    { title: 'Categorias', icon: <CategoryIcon sx={{ fontSize: 40 }} />, color: '#1976d2' },
    { title: 'Produtos', icon: <ProductIcon sx={{ fontSize: 40 }} />, color: '#2e7d32' },
    { title: 'Operacoes', icon: <OperationIcon sx={{ fontSize: 40 }} />, color: '#ed6c02' },
  ];

  // Cards adicionais para admin
  if (hasRole(['admin'])) {
    cards.push(
      { title: 'Usuarios', icon: <PeopleIcon sx={{ fontSize: 40 }} />, color: '#9c27b0' },
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Bem-vindo, {user?.name}!
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Role: {user?.roles?.map((r) => r.name).join(', ')}
      </Typography>

      <Grid container spacing={3}>
        {cards.map((card) => (
          <Grid item xs={12} sm={6} md={3} key={card.title}>
            <Paper
              sx={{
                p: 3, display: 'flex', alignItems: 'center', gap: 2,
                borderLeft: `4px solid ${card.color}`,
              }}
              elevation={2}
            >
              <Box sx={{ color: card.color }}>{card.icon}</Box>
              <Typography variant="h6">{card.title}</Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
```

### 5.10 Paginas de autenticacao

#### Login

Crie `src/pages/Login.tsx`:

```typescript
import { useState } from 'react';
import {
  Box, Paper, TextField, Button, Typography, Alert, Link as MuiLink,
} from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

/**
 * Login — pagina publica de autenticacao.
 *
 * FLUXO:
 * 1. Usuario preenche email e senha
 * 2. Ao clicar "Entrar", chama login() do AuthContext
 * 3. login() faz POST /api/auth/login e salva o JWT
 * 4. Se sucesso, navega para "/" (Dashboard)
 * 5. Se erro (credenciais incorretas), mostra mensagem de erro
 *
 * DESIGN:
 * - Centralizado na tela com maxWidth de 400px
 * - Paper com elevacao para dar destaque ao formulario
 * - Link para pagina de registro para novos usuarios
 */
export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();     // Evita reload da pagina (comportamento padrao de forms)
    setError('');           // Limpa erro anterior
    setLoading(true);

    try {
      await login(email, password);   // Chama AuthContext.login()
      navigate('/');                  // Redireciona para Dashboard
    } catch (err: any) {
      // Mostra mensagem de erro da API ou mensagem generica
      setError(err.response?.data?.message || 'Erro ao fazer login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        bgcolor: 'background.default',
      }}
    >
      <Paper sx={{ p: 4, maxWidth: 400, width: '100%' }} elevation={3}>
        <Typography variant="h5" align="center" gutterBottom>
          Login
        </Typography>

        {/* Alert de erro — so aparece quando ha erro */}
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <form onSubmit={handleSubmit}>
          <TextField
            label="Email"
            type="email"
            fullWidth
            required
            margin="normal"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <TextField
            label="Senha"
            type="password"
            fullWidth
            required
            margin="normal"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Button
            type="submit"
            variant="contained"
            fullWidth
            size="large"
            disabled={loading}
            sx={{ mt: 2 }}
          >
            {loading ? 'Entrando...' : 'Entrar'}
          </Button>
        </form>

        <Typography align="center" sx={{ mt: 2 }}>
          Nao tem conta?{' '}
          <MuiLink component={Link} to="/register">
            Cadastre-se
          </MuiLink>
        </Typography>
      </Paper>
    </Box>
  );
}
```

#### Register

Crie `src/pages/Register.tsx`:

```typescript
import { useState } from 'react';
import {
  Box, Paper, TextField, Button, Typography, Alert, Link as MuiLink,
} from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

/**
 * Register — pagina publica de cadastro de novos usuarios.
 *
 * FLUXO:
 * 1. Usuario preenche nome, email e senha
 * 2. Ao clicar "Cadastrar", chama register() do AuthContext
 * 3. register() faz POST /api/auth/register
 * 4. Se sucesso, redireciona para /login (NAO faz login automatico)
 * 5. Se erro (email ja existe), mostra mensagem de erro
 *
 * NOTA: Usuarios registrados por esta pagina NAO recebem role nenhuma.
 * O admin deve atribuir roles manualmente pela pagina de Users.
 */
export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await register(name, email, password);
      navigate('/login');   // Redireciona para login apos cadastro bem-sucedido
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao cadastrar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        bgcolor: 'background.default',
      }}
    >
      <Paper sx={{ p: 4, maxWidth: 400, width: '100%' }} elevation={3}>
        <Typography variant="h5" align="center" gutterBottom>
          Cadastro
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <form onSubmit={handleSubmit}>
          <TextField
            label="Nome"
            fullWidth
            required
            margin="normal"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <TextField
            label="Email"
            type="email"
            fullWidth
            required
            margin="normal"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <TextField
            label="Senha"
            type="password"
            fullWidth
            required
            margin="normal"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Button
            type="submit"
            variant="contained"
            fullWidth
            size="large"
            disabled={loading}
            sx={{ mt: 2 }}
          >
            {loading ? 'Cadastrando...' : 'Cadastrar'}
          </Button>
        </form>

        <Typography align="center" sx={{ mt: 2 }}>
          Ja tem conta?{' '}
          <MuiLink component={Link} to="/login">
            Faca login
          </MuiLink>
        </Typography>
      </Paper>
    </Box>
  );
}
```

### 5.11 Paginas CRUD (Categories, Products, Operations)

Cada modulo CRUD segue o mesmo padrao com 2 paginas:

1. **Lista** (`XxxList.tsx`) — DataGrid server-side + filtros + acoes
2. **Formulario** (`XxxForm.tsx`) — criacao E edicao no mesmo componente

Abaixo, o modulo de **Categories** eh implementado por completo como modelo. Os modulos de **Products** e **Operations** seguem o mesmo padrao (com campos diferentes).

#### CategoriesList

Crie `src/pages/Categories/CategoriesList.tsx`:

```typescript
import { useState } from 'react';
import {
  Box, Typography, Button, TextField, IconButton, Stack,
  Dialog, DialogTitle, DialogContent, DialogActions,
} from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import { Add, Edit, Delete, FilterAltOff } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useServerDataGrid } from '../../hooks/useServerDataGrid';
import { categoriesApi } from '../../api/category.api';
import type { Category, CategoryFilter } from '../../types/category.types';

/**
 * CategoriesList — pagina de listagem de categorias com DataGrid server-side.
 *
 * FUNCIONALIDADES:
 * 1. Paginacao server-side (backend retorna apenas os registros da pagina atual)
 * 2. Ordenacao server-side (clicar na coluna envia sortBy + sortOrder a API)
 * 3. Filtros por nome e status (enviados como query params)
 * 4. Botao "Nova Categoria" que navega para o formulario de criacao
 * 5. Botoes de acao por linha: Editar (navega para form) e Excluir (dialog de confirmacao)
 *
 * O hook useServerDataGrid gerencia TODA a logica de comunicacao com a API.
 * O componente so precisa definir as colunas e os filtros.
 */
export default function CategoriesList() {
  const navigate = useNavigate();
  /** Id do item sendo excluido (usado para controlar o dialog de confirmacao) */
  const [deleteId, setDeleteId] = useState<string | null>(null);

  /**
   * Hook que gerencia paginacao, ordenacao e filtros.
   * Retorna: rows, rowCount, loading, paginationModel, sortModel, filters, etc.
   */
  const {
    rows, rowCount, loading,
    paginationModel, setPaginationModel,
    sortModel, setSortModel,
    filters, setFilters, resetFilters,
    refetch,
  } = useServerDataGrid<CategoryFilter>({
    fetchFn: categoriesApi.getAll,   // Funcao da API que busca categorias paginadas
    initialFilters: { name: '', isActive: '' },
  });

  /**
   * Definicao das colunas do DataGrid.
   * - field: nome da propriedade no objeto retornado pela API
   * - headerName: titulo exibido no cabecalho da coluna
   * - flex: proporcao do espaco ocupado (similar a flexGrow no CSS)
   * - sortable: permite clicar no cabecalho para ordenar
   * - renderCell: funcao para renderizar conteudo customizado na celula
   */
  const columns: GridColDef[] = [
    { field: 'name', headerName: 'Nome', flex: 1 },
    { field: 'description', headerName: 'Descricao', flex: 2 },
    {
      field: 'isActive', headerName: 'Status', width: 100,
      renderCell: ({ value }) => value ? 'Ativo' : 'Inativo',
    },
    {
      field: 'createdAt', headerName: 'Criado em', width: 180,
      renderCell: ({ value }) => new Date(value).toLocaleDateString('pt-BR'),
    },
    {
      field: 'actions', headerName: 'Acoes', width: 120, sortable: false,
      renderCell: ({ row }) => (
        <Stack direction="row" spacing={1}>
          <IconButton size="small" onClick={() => navigate(`/categories/${row.id}/edit`)}>
            <Edit fontSize="small" />
          </IconButton>
          <IconButton size="small" color="error" onClick={() => setDeleteId(row.id)}>
            <Delete fontSize="small" />
          </IconButton>
        </Stack>
      ),
    },
  ];

  /** Executa a exclusao chamando DELETE /api/categories/:id */
  const handleDelete = async () => {
    if (!deleteId) return;
    await categoriesApi.delete(deleteId);
    setDeleteId(null);   // Fecha o dialog
    refetch();           // Recarrega a lista apos exclusao
  };

  return (
    <Box>
      {/* Cabecalho: titulo + botao de criar */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h5">Categorias</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/categories/new')}>
          Nova Categoria
        </Button>
      </Box>

      {/* Area de filtros */}
      <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
        <TextField
          label="Nome" size="small"
          value={filters.name}
          onChange={(e) => setFilters({ ...filters, name: e.target.value })}
        />
        <TextField
          label="Status" size="small" select
          SelectProps={{ native: true }}
          value={filters.isActive}
          onChange={(e) => setFilters({ ...filters, isActive: e.target.value })}
        >
          <option value="">Todos</option>
          <option value="true">Ativo</option>
          <option value="false">Inativo</option>
        </TextField>
        <IconButton onClick={resetFilters} title="Limpar filtros">
          <FilterAltOff />
        </IconButton>
      </Stack>

      {/* DataGrid com paginacao e ordenacao server-side */}
      <DataGrid
        rows={rows}
        columns={columns}
        rowCount={rowCount}
        loading={loading}
        pageSizeOptions={[5, 10, 25]}
        paginationModel={paginationModel}
        onPaginationModelChange={setPaginationModel}
        sortModel={sortModel}
        onSortModelChange={setSortModel}
        paginationMode="server"        // IMPORTANTE: diz ao DataGrid que paginacao eh server-side
        sortingMode="server"           // IMPORTANTE: diz ao DataGrid que ordenacao eh server-side
        disableRowSelectionOnClick
      />

      {/* Dialog de confirmacao de exclusao */}
      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)}>
        <DialogTitle>Confirmar exclusao</DialogTitle>
        <DialogContent>Tem certeza que deseja excluir esta categoria?</DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)}>Cancelar</Button>
          <Button onClick={handleDelete} color="error" variant="contained">Excluir</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
```

#### CategoryForm

Crie `src/pages/Categories/CategoryForm.tsx`:

```typescript
import { useState, useEffect } from 'react';
import {
  Box, Paper, TextField, Button, Typography, Switch, FormControlLabel, Alert,
} from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { categoriesApi } from '../../api/category.api';

/**
 * CategoryForm — formulario de criacao E edicao de categorias.
 *
 * COMO SABER SE EH CRIACAO OU EDICAO?
 * - Se a URL tem :id (ex: /categories/abc-123/edit) -> EDICAO
 * - Se nao tem id (ex: /categories/new) -> CRIACAO
 *
 * O hook useParams() do React Router extrai parametros da URL.
 *
 * FLUXO DE EDICAO:
 * 1. Componente monta -> useEffect detecta id na URL
 * 2. Chama GET /api/categories/:id para buscar dados existentes
 * 3. Preenche o formulario com os dados retornados
 * 4. Ao salvar, chama PATCH /api/categories/:id com os dados alterados
 *
 * FLUXO DE CRIACAO:
 * 1. Componente monta -> sem id na URL, formulario fica vazio
 * 2. Ao salvar, chama POST /api/categories com os dados preenchidos
 */
export default function CategoryForm() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();   // Extrai :id da URL (undefined se criacao)
  const isEdit = Boolean(id);                    // true = edicao, false = criacao

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  /**
   * Efeito de carregamento — se estamos editando, busca os dados existentes.
   * Roda quando o componente monta OU quando o id muda.
   */
  useEffect(() => {
    if (id) {
      categoriesApi.getById(id).then((category) => {
        setName(category.name);
        setDescription(category.description || '');
        setIsActive(category.isActive);
      });
    }
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isEdit) {
        // EDICAO: PATCH /api/categories/:id
        await categoriesApi.update(id!, { name, description, isActive });
      } else {
        // CRIACAO: POST /api/categories
        await categoriesApi.create({ name, description, isActive });
      }
      navigate('/categories');   // Volta para lista apos salvar
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao salvar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box maxWidth={600}>
      <Typography variant="h5" gutterBottom>
        {isEdit ? 'Editar Categoria' : 'Nova Categoria'}
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper sx={{ p: 3 }}>
        <form onSubmit={handleSubmit}>
          <TextField
            label="Nome"
            fullWidth required
            margin="normal"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <TextField
            label="Descricao"
            fullWidth multiline rows={3}
            margin="normal"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <FormControlLabel
            control={<Switch checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />}
            label="Ativo"
            sx={{ mt: 1 }}
          />

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button type="submit" variant="contained" disabled={loading}>
              {loading ? 'Salvando...' : 'Salvar'}
            </Button>
            <Button variant="outlined" onClick={() => navigate('/categories')}>
              Cancelar
            </Button>
          </Box>
        </form>
      </Paper>
    </Box>
  );
}
```

#### ProductsList

Crie `src/pages/Products/ProductsList.tsx`:

```typescript
import { useState } from 'react';
import {
  Box, Typography, Button, TextField, IconButton, Stack,
  Dialog, DialogTitle, DialogContent, DialogActions,
} from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import { Add, Edit, Delete, FilterAltOff } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useServerDataGrid } from '../../hooks/useServerDataGrid';
import { productsApi } from '../../api/product.api';
import type { ProductFilter } from '../../types/product.types';

/**
 * ProductsList — listagem de produtos com DataGrid server-side.
 *
 * DIFERENCAS em relacao ao CategoriesList:
 * 1. Mais filtros: categoryId, priceMin, priceMax (alem de name e isActive)
 * 2. Colunas especificas: price (formatado R$), category (nome via relacao)
 * 3. A coluna "category" acessa row.category?.name porque o backend
 *    retorna o objeto Category populado via JOIN (eager relation)
 */
export default function ProductsList() {
  const navigate = useNavigate();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const {
    rows, rowCount, loading,
    paginationModel, setPaginationModel,
    sortModel, setSortModel,
    filters, setFilters, resetFilters,
    refetch,
  } = useServerDataGrid<ProductFilter>({
    fetchFn: productsApi.getAll,
    /**
     * Filtros iniciais — todos vazios.
     * Diferente de Categories, Products tem filtros extras:
     * - categoryId: filtra por categoria (UUID)
     * - priceMin/priceMax: faixa de preco
     */
    initialFilters: { name: '', categoryId: '', isActive: '', priceMin: '', priceMax: '' },
  });

  const columns: GridColDef[] = [
    { field: 'name', headerName: 'Nome', flex: 1 },
    {
      /** Coluna de preco — formata como moeda brasileira (R$ 0,00) */
      field: 'price', headerName: 'Preco', width: 120,
      renderCell: ({ value }) => `R$ ${Number(value).toFixed(2)}`,
    },
    {
      /**
       * Coluna de categoria — acessa o objeto populado.
       * O backend retorna: { ..., category: { id, name, ... } }
       * Aqui acessamos row.category?.name para exibir o nome.
       * O ?. protege contra null (caso a categoria tenha sido removida).
       */
      field: 'category', headerName: 'Categoria', flex: 1,
      renderCell: ({ row }) => row.category?.name || '-',
    },
    {
      field: 'isActive', headerName: 'Status', width: 100,
      renderCell: ({ value }) => value ? 'Ativo' : 'Inativo',
    },
    {
      field: 'actions', headerName: 'Acoes', width: 120, sortable: false,
      renderCell: ({ row }) => (
        <Stack direction="row" spacing={1}>
          <IconButton size="small" onClick={() => navigate(`/products/${row.id}/edit`)}>
            <Edit fontSize="small" />
          </IconButton>
          <IconButton size="small" color="error" onClick={() => setDeleteId(row.id)}>
            <Delete fontSize="small" />
          </IconButton>
        </Stack>
      ),
    },
  ];

  const handleDelete = async () => {
    if (!deleteId) return;
    await productsApi.delete(deleteId);
    setDeleteId(null);
    refetch();
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h5">Produtos</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/products/new')}>
          Novo Produto
        </Button>
      </Box>

      {/* Filtros — mais campos que Categories */}
      <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
        <TextField label="Nome" size="small" value={filters.name}
          onChange={(e) => setFilters({ ...filters, name: e.target.value })} />
        <TextField label="Status" size="small" select SelectProps={{ native: true }}
          value={filters.isActive}
          onChange={(e) => setFilters({ ...filters, isActive: e.target.value })}>
          <option value="">Todos</option>
          <option value="true">Ativo</option>
          <option value="false">Inativo</option>
        </TextField>
        <IconButton onClick={resetFilters} title="Limpar filtros">
          <FilterAltOff />
        </IconButton>
      </Stack>

      <DataGrid
        rows={rows} columns={columns} rowCount={rowCount} loading={loading}
        pageSizeOptions={[5, 10, 25]}
        paginationModel={paginationModel} onPaginationModelChange={setPaginationModel}
        sortModel={sortModel} onSortModelChange={setSortModel}
        paginationMode="server" sortingMode="server"
        disableRowSelectionOnClick
      />

      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)}>
        <DialogTitle>Confirmar exclusao</DialogTitle>
        <DialogContent>Tem certeza que deseja excluir esse produto?</DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)}>Cancelar</Button>
          <Button onClick={handleDelete} color="error" variant="contained">Excluir</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
```

#### ProductForm

Crie `src/pages/Products/ProductForm.tsx`:

```typescript
import { useState, useEffect } from 'react';
import {
  Box, Paper, TextField, Button, Typography, Switch, FormControlLabel, Alert, MenuItem,
} from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { productsApi } from '../../api/product.api';
import { categoriesApi } from '../../api/category.api';
import type { Category } from '../../types/category.types';

/**
 * ProductForm — formulario de criacao/edicao de produtos.
 *
 * DIFERENCAS em relacao ao CategoryForm:
 * 1. Campo "Preco" — input numerico com step 0.01 (decimal) e min 0
 * 2. Select "Categoria" — carregado dinamicamente da API (GET /api/categories)
 *    O usuario seleciona uma categoria pelo nome e o form envia o categoryId (UUID)
 * 3. Campo "Descricao" — opcional, como em Categories
 * 4. Switch "Ativo" — igual ao de Categories
 *
 * FLUXO DO SELECT DE CATEGORIA:
 * 1. useEffect carrega todas as categorias ao montar (limit: 100)
 * 2. Renderiza como <MenuItem> dentro de um TextField select
 * 3. O value de cada MenuItem eh o category.id (UUID)
 * 4. Ao salvar, envia categoryId no payload
 */
export default function ProductForm() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');              // String para facilitar input
  const [categoryId, setCategoryId] = useState('');    // UUID da categoria selecionada
  const [isActive, setIsActive] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);  // Opcoes do select
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  /**
   * Carrega todas as categorias para popular o select.
   * limit: 100 garante que todas aparecem (ajuste se tiver mais que 100).
   */
  useEffect(() => {
    categoriesApi.getAll({ limit: 100 }).then((res) => setCategories(res.data));
  }, []);

  /** Se editando, carrega os dados do produto existente */
  useEffect(() => {
    if (id) {
      productsApi.getById(id).then((product) => {
        setName(product.name);
        setDescription(product.description || '');
        setPrice(String(product.price));     // Converte number para string para o input
        setCategoryId(product.categoryId);
        setIsActive(product.isActive);
      });
    }
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = {
        name,
        description,
        price: Number(price),    // Converte string de volta para number antes de enviar
        categoryId,
        isActive,
      };

      if (isEdit) {
        await productsApi.update(id!, payload);
      } else {
        await productsApi.create(payload);
      }
      navigate('/products');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao salvar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box maxWidth={600}>
      <Typography variant="h5" gutterBottom>
        {isEdit ? 'Editar Produto' : 'Novo Produto'}
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper sx={{ p: 3 }}>
        <form onSubmit={handleSubmit}>
          <TextField label="Nome" fullWidth required margin="normal"
            value={name} onChange={(e) => setName(e.target.value)} />

          <TextField label="Descricao" fullWidth multiline rows={3} margin="normal"
            value={description} onChange={(e) => setDescription(e.target.value)} />

          {/**
           * Campo de preco — type="number" com:
           * - step="0.01" permite centavos (ex: 29.99)
           * - min="0" impede valores negativos
           * - inputProps passa atributos diretamente para o <input> HTML
           */}
          <TextField label="Preco" type="number" fullWidth required margin="normal"
            inputProps={{ step: '0.01', min: '0' }}
            value={price} onChange={(e) => setPrice(e.target.value)} />

          {/**
           * Select de categoria — carrega opcoes da API.
           * Cada MenuItem tem:
           * - key: id da categoria (para o React identificar cada item)
           * - value: id da categoria (UUID enviado ao backend como categoryId)
           * - children: nome da categoria (texto exibido ao usuario)
           */}
          <TextField label="Categoria" select fullWidth required margin="normal"
            value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            {categories.map((cat) => (
              <MenuItem key={cat.id} value={cat.id}>{cat.name}</MenuItem>
            ))}
          </TextField>

          <FormControlLabel
            control={<Switch checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />}
            label="Ativo" sx={{ mt: 1 }}
          />

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button type="submit" variant="contained" disabled={loading}>
              {loading ? 'Salvando...' : 'Salvar'}
            </Button>
            <Button variant="outlined" onClick={() => navigate('/products')}>Cancelar</Button>
          </Box>
        </form>
      </Paper>
    </Box>
  );
}
```

#### OperationsList

Crie `src/pages/Operations/OperationsList.tsx`:

```typescript
import { useState } from 'react';
import {
  Box, Typography, Button, TextField, IconButton, Stack,
  Dialog, DialogTitle, DialogContent, DialogActions,
} from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import { Add, Edit, Delete, FilterAltOff } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useServerDataGrid } from '../../hooks/useServerDataGrid';
import { operationsApi } from '../../api/operation.api';
import type { OperationFilter } from '../../types/operation.types';

/**
 * OperationsList — listagem de operacoes com DataGrid server-side.
 *
 * DIFERENCAS em relacao ao CategoriesList:
 * 1. Usa campo "status" (boolean) ao inves de "isActive"
 * 2. Nao tem coluna "description" (operacoes nao tem descricao)
 * 3. Filtro por "status" ao inves de "isActive"
 */
export default function OperationsList() {
  const navigate = useNavigate();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const {
    rows, rowCount, loading,
    paginationModel, setPaginationModel,
    sortModel, setSortModel,
    filters, setFilters, resetFilters,
    refetch,
  } = useServerDataGrid<OperationFilter>({
    fetchFn: operationsApi.getAll,
    initialFilters: { name: '', status: '' },
  });

  const columns: GridColDef[] = [
    { field: 'name', headerName: 'Nome', flex: 1 },
    {
      /** "status" ao inves de "isActive" — especifico de Operations */
      field: 'status', headerName: 'Status', width: 100,
      renderCell: ({ value }) => value ? 'Ativo' : 'Inativo',
    },
    {
      field: 'createdAt', headerName: 'Criado em', width: 180,
      renderCell: ({ value }) => new Date(value).toLocaleDateString('pt-BR'),
    },
    {
      field: 'actions', headerName: 'Acoes', width: 120, sortable: false,
      renderCell: ({ row }) => (
        <Stack direction="row" spacing={1}>
          <IconButton size="small" onClick={() => navigate(`/operations/${row.id}/edit`)}>
            <Edit fontSize="small" />
          </IconButton>
          <IconButton size="small" color="error" onClick={() => setDeleteId(row.id)}>
            <Delete fontSize="small" />
          </IconButton>
        </Stack>
      ),
    },
  ];

  const handleDelete = async () => {
    if (!deleteId) return;
    await operationsApi.delete(deleteId);
    setDeleteId(null);
    refetch();
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h5">Operacoes</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/operations/new')}>
          Nova Operacao
        </Button>
      </Box>

      <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
        <TextField label="Nome" size="small" value={filters.name}
          onChange={(e) => setFilters({ ...filters, name: e.target.value })} />
        {/** Filtro por "status" (nao "isActive") */}
        <TextField label="Status" size="small" select SelectProps={{ native: true }}
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
          <option value="">Todos</option>
          <option value="true">Ativo</option>
          <option value="false">Inativo</option>
        </TextField>
        <IconButton onClick={resetFilters} title="Limpar filtros">
          <FilterAltOff />
        </IconButton>
      </Stack>

      <DataGrid
        rows={rows} columns={columns} rowCount={rowCount} loading={loading}
        pageSizeOptions={[5, 10, 25]}
        paginationModel={paginationModel} onPaginationModelChange={setPaginationModel}
        sortModel={sortModel} onSortModelChange={setSortModel}
        paginationMode="server" sortingMode="server"
        disableRowSelectionOnClick
      />

      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)}>
        <DialogTitle>Confirmar exclusao</DialogTitle>
        <DialogContent>Tem certeza que deseja excluir essa operacao?</DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)}>Cancelar</Button>
          <Button onClick={handleDelete} color="error" variant="contained">Excluir</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
```

#### OperationsForm

Crie `src/pages/Operations/OperationsForm.tsx`:

```typescript
import { useState, useEffect } from 'react';
import {
  Box, Paper, TextField, Button, Typography, Switch, FormControlLabel, Alert,
} from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { operationsApi } from '../../api/operation.api';

/**
 * OperationsForm — formulario de criacao/edicao de operacoes.
 *
 * DIFERENCAS em relacao ao CategoryForm:
 * 1. Nao tem campo "description" (operacoes sao mais simples)
 * 2. Usa "status" ao inves de "isActive"
 * 3. Apenas 2 campos: name (texto) e status (switch boolean)
 */
export default function OperationsForm() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);

  const [name, setName] = useState('');
  const [status, setStatus] = useState(true);   // "status" ao inves de "isActive"
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (id) {
      operationsApi.getById(id).then((operation) => {
        setName(operation.name);
        setStatus(operation.status);
      });
    }
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isEdit) {
        await operationsApi.update(id!, { name, status });
      } else {
        await operationsApi.create({ name, status });
      }
      navigate('/operations');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao salvar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box maxWidth={600}>
      <Typography variant="h5" gutterBottom>
        {isEdit ? 'Editar Operacao' : 'Nova Operacao'}
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper sx={{ p: 3 }}>
        <form onSubmit={handleSubmit}>
          <TextField label="Nome" fullWidth required margin="normal"
            value={name} onChange={(e) => setName(e.target.value)} />

          {/** Switch de status (nao isActive) */}
          <FormControlLabel
            control={<Switch checked={status} onChange={(e) => setStatus(e.target.checked)} />}
            label="Ativo" sx={{ mt: 1 }}
          />

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button type="submit" variant="contained" disabled={loading}>
              {loading ? 'Salvando...' : 'Salvar'}
            </Button>
            <Button variant="outlined" onClick={() => navigate('/operations')}>Cancelar</Button>
          </Box>
        </form>
      </Paper>
    </Box>
  );
}
```

### 5.12 Paginas ACL (Users, Roles, Permissions)

As paginas de ACL seguem o padrao de lista + formulario, com funcionalidades especificas para gerenciamento de acesso.

#### UsersList

Crie `src/pages/Users/UsersList.tsx`:

```typescript
import { useState } from 'react';
import {
  Box, Typography, Button, TextField, IconButton, Stack, Chip,
  Dialog, DialogTitle, DialogContent, DialogActions,
} from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import { Add, Edit, Delete, FilterAltOff } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useServerDataGrid } from '../../hooks/useServerDataGrid';
import { usersApi } from '../../api/users.api';
import type { UserFilter } from '../../types/user.types';

/**
 * UsersList — listagem de usuarios (admin only).
 *
 * DIFERENCIAIS em relacao as listas CRUD:
 * 1. Coluna "Roles" que renderiza chips coloridos (ex: [admin] [manager])
 * 2. Coluna "Status" com cores (verde = ativo, vermelho = inativo)
 * 3. Filtros avancados: nome, email, role, status, data de criacao
 * 4. Soft delete: ao excluir, marca isActive=false (nao remove do banco)
 */
export default function UsersList() {
  const navigate = useNavigate();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const {
    rows, rowCount, loading,
    paginationModel, setPaginationModel,
    sortModel, setSortModel,
    filters, setFilters, resetFilters,
    refetch,
  } = useServerDataGrid<UserFilter>({
    fetchFn: usersApi.getAll,
    initialFilters: { name: '', email: '', role: '', isActive: '' },
  });

  const columns: GridColDef[] = [
    { field: 'name', headerName: 'Nome', flex: 1 },
    { field: 'email', headerName: 'Email', flex: 1 },
    {
      field: 'roles', headerName: 'Roles', flex: 1, sortable: false,
      /** Renderiza cada role como um Chip colorido (tag visual) */
      renderCell: ({ value }) => (
        <Stack direction="row" spacing={0.5}>
          {value?.map((role: any) => (
            <Chip key={role.id} label={role.name} size="small" color="primary" variant="outlined" />
          ))}
        </Stack>
      ),
    },
    {
      field: 'isActive', headerName: 'Status', width: 100,
      renderCell: ({ value }) => (
        <Chip
          label={value ? 'Ativo' : 'Inativo'}
          color={value ? 'success' : 'error'}
          size="small"
        />
      ),
    },
    {
      field: 'createdAt', headerName: 'Criado em', width: 150,
      renderCell: ({ value }) => new Date(value).toLocaleDateString('pt-BR'),
    },
    {
      field: 'actions', headerName: 'Acoes', width: 120, sortable: false,
      renderCell: ({ row }) => (
        <Stack direction="row" spacing={1}>
          <IconButton size="small" onClick={() => navigate(`/users/${row.id}/edit`)}>
            <Edit fontSize="small" />
          </IconButton>
          <IconButton size="small" color="error" onClick={() => setDeleteId(row.id)}>
            <Delete fontSize="small" />
          </IconButton>
        </Stack>
      ),
    },
  ];

  const handleDelete = async () => {
    if (!deleteId) return;
    await usersApi.delete(deleteId);   // Soft delete — marca isActive=false
    setDeleteId(null);
    refetch();
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h5">Usuarios</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/users/new')}>
          Novo Usuario
        </Button>
      </Box>

      <Stack direction="row" spacing={2} sx={{ mb: 2 }} flexWrap="wrap">
        <TextField label="Nome" size="small" value={filters.name}
          onChange={(e) => setFilters({ ...filters, name: e.target.value })} />
        <TextField label="Email" size="small" value={filters.email}
          onChange={(e) => setFilters({ ...filters, email: e.target.value })} />
        <TextField label="Status" size="small" select SelectProps={{ native: true }}
          value={filters.isActive}
          onChange={(e) => setFilters({ ...filters, isActive: e.target.value })}>
          <option value="">Todos</option>
          <option value="true">Ativo</option>
          <option value="false">Inativo</option>
        </TextField>
        <IconButton onClick={resetFilters}><FilterAltOff /></IconButton>
      </Stack>

      <DataGrid
        rows={rows} columns={columns} rowCount={rowCount} loading={loading}
        pageSizeOptions={[5, 10, 25]}
        paginationModel={paginationModel} onPaginationModelChange={setPaginationModel}
        sortModel={sortModel} onSortModelChange={setSortModel}
        paginationMode="server" sortingMode="server"
        disableRowSelectionOnClick
      />

      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)}>
        <DialogTitle>Confirmar exclusao</DialogTitle>
        <DialogContent>O usuario sera desativado (soft delete).</DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)}>Cancelar</Button>
          <Button onClick={handleDelete} color="error" variant="contained">Desativar</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
```

#### UserForm

Crie `src/pages/Users/UserForm.tsx`:

```typescript
import { useState, useEffect } from 'react';
import {
  Box, Paper, TextField, Button, Typography, Alert,
  FormGroup, FormControlLabel, Checkbox, Switch, Divider,
} from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { usersApi } from '../../api/users.api';
import { rolesApi } from '../../api/roles.api';
import type { RoleItem } from '../../types/role.types';

/**
 * UserForm — formulario de criacao/edicao de usuarios (admin only).
 *
 * DIFERENCIAIS em relacao ao CategoryForm:
 * 1. Campo de senha (apenas na criacao — nao pode editar senha)
 * 2. Switch de isActive (ativar/desativar usuario)
 * 3. Checkboxes para selecionar ROLES (carregados dinamicamente da API)
 *
 * ASSOCIACAO DE ROLES:
 * - Carrega todas as roles via GET /api/roles
 * - Renderiza como checkboxes
 * - Envia roleIds[] no create/update
 * - O backend associa via tabela pivot user_roles (ManyToMany)
 */
export default function UserForm() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>([]);
  const [availableRoles, setAvailableRoles] = useState<RoleItem[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  /** Carrega todas as roles disponiveis ao montar o componente */
  useEffect(() => {
    rolesApi.getAll({ limit: 100 }).then((res) => setAvailableRoles(res.data));
  }, []);

  /** Se editando, carrega os dados do usuario */
  useEffect(() => {
    if (id) {
      usersApi.getById(id).then((user) => {
        setName(user.name);
        setEmail(user.email);
        setIsActive(user.isActive);
        setSelectedRoleIds(user.roles.map((r: any) => r.id));  // IDs dos roles atuais
      });
    }
  }, [id]);

  /** Toggle de checkbox de role */
  const toggleRole = (roleId: string) => {
    setSelectedRoleIds((prev) =>
      prev.includes(roleId)
        ? prev.filter((id) => id !== roleId)    // Remove se ja estava selecionado
        : [...prev, roleId]                      // Adiciona se nao estava
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isEdit) {
        // EDICAO: envia apenas name, isActive e roleIds (nao pode mudar email/senha)
        await usersApi.update(id!, { name, isActive, roleIds: selectedRoleIds });
      } else {
        // CRIACAO: envia todos os campos incluindo email e senha
        await usersApi.create({ name, email, password, roleIds: selectedRoleIds });
      }
      navigate('/users');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao salvar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box maxWidth={600}>
      <Typography variant="h5" gutterBottom>
        {isEdit ? 'Editar Usuario' : 'Novo Usuario'}
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper sx={{ p: 3 }}>
        <form onSubmit={handleSubmit}>
          <TextField label="Nome" fullWidth required margin="normal"
            value={name} onChange={(e) => setName(e.target.value)} />

          {/* Email e senha so aparecem na criacao */}
          {!isEdit && (
            <>
              <TextField label="Email" type="email" fullWidth required margin="normal"
                value={email} onChange={(e) => setEmail(e.target.value)} />
              <TextField label="Senha" type="password" fullWidth required margin="normal"
                value={password} onChange={(e) => setPassword(e.target.value)} />
            </>
          )}

          <FormControlLabel
            control={<Switch checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />}
            label="Ativo" sx={{ mt: 1, display: 'block' }}
          />

          <Divider sx={{ my: 2 }} />
          <Typography variant="subtitle1" gutterBottom>Roles</Typography>

          {/* Checkboxes para selecionar roles */}
          <FormGroup>
            {availableRoles.map((role) => (
              <FormControlLabel
                key={role.id}
                control={
                  <Checkbox
                    checked={selectedRoleIds.includes(role.id)}
                    onChange={() => toggleRole(role.id)}
                  />
                }
                label={`${role.name} ${role.description ? `— ${role.description}` : ''}`}
              />
            ))}
          </FormGroup>

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button type="submit" variant="contained" disabled={loading}>
              {loading ? 'Salvando...' : 'Salvar'}
            </Button>
            <Button variant="outlined" onClick={() => navigate('/users')}>Cancelar</Button>
          </Box>
        </form>
      </Paper>
    </Box>
  );
}
```

#### RoleForm (com checkboxes de Permissions agrupados por modulo)

Crie `src/pages/Roles/RoleForm.tsx`:

```typescript
import { useState, useEffect } from 'react';
import {
  Box, Paper, TextField, Button, Typography, Alert, Divider,
  FormGroup, FormControlLabel, Checkbox,
} from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { rolesApi } from '../../api/roles.api';
import { permissionsApi } from '../../api/permissions.api';
import type { Permission } from '../../types/permission.types';

/**
 * RoleForm — formulario de criacao/edicao de roles (admin only).
 *
 * DESTAQUE: Checkboxes de permissions agrupados por modulo.
 *
 * As permissions seguem o padrao "modulo.acao" (ex: "users.create").
 * O formulario agrupa automaticamente por modulo e oferece um checkbox
 * "Selecionar todos" por grupo.
 *
 * Exemplo visual:
 *   [ ] users (selecionar todos)
 *       [x] users.create
 *       [x] users.view
 *       [ ] users.edit
 *       [ ] users.delete
 *
 *   [ ] categories (selecionar todos)
 *       [x] categories.create
 *       ...
 */
export default function RoleForm() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedPermIds, setSelectedPermIds] = useState<string[]>([]);
  const [allPermissions, setAllPermissions] = useState<Permission[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  /** Carrega todas as permissions disponiveis */
  useEffect(() => {
    permissionsApi.getAll({ limit: 100 }).then((res) => setAllPermissions(res.data));
  }, []);

  /** Se editando, carrega dados do role */
  useEffect(() => {
    if (id) {
      rolesApi.getById(id).then((role) => {
        setName(role.name);
        setDescription(role.description || '');
        setSelectedPermIds(role.permissions.map((p: any) => p.id));
      });
    }
  }, [id]);

  /**
   * Agrupa permissions por modulo.
   * "users.create" -> modulo = "users"
   * Resultado: { users: [perm1, perm2], categories: [perm3, perm4], ... }
   */
  const grouped = allPermissions.reduce<Record<string, Permission[]>>((acc, perm) => {
    const module = perm.name.split('.')[0];   // Ex: "users" de "users.create"
    if (!acc[module]) acc[module] = [];
    acc[module].push(perm);
    return acc;
  }, {});

  /** Toggle individual de permission */
  const togglePerm = (permId: string) => {
    setSelectedPermIds((prev) =>
      prev.includes(permId) ? prev.filter((id) => id !== permId) : [...prev, permId]
    );
  };

  /** Toggle "selecionar todos" de um modulo */
  const toggleModule = (modulePerms: Permission[]) => {
    const moduleIds = modulePerms.map((p) => p.id);
    const allSelected = moduleIds.every((id) => selectedPermIds.includes(id));

    if (allSelected) {
      // Desmarca todos do modulo
      setSelectedPermIds((prev) => prev.filter((id) => !moduleIds.includes(id)));
    } else {
      // Marca todos do modulo
      setSelectedPermIds((prev) => [...new Set([...prev, ...moduleIds])]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = { name, description, permissionIds: selectedPermIds };
      if (isEdit) {
        await rolesApi.update(id!, payload);
      } else {
        await rolesApi.create(payload);
      }
      navigate('/roles');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao salvar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box maxWidth={700}>
      <Typography variant="h5" gutterBottom>
        {isEdit ? 'Editar Role' : 'Nova Role'}
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper sx={{ p: 3 }}>
        <form onSubmit={handleSubmit}>
          <TextField label="Nome" fullWidth required margin="normal"
            value={name} onChange={(e) => setName(e.target.value)} />
          <TextField label="Descricao" fullWidth margin="normal"
            value={description} onChange={(e) => setDescription(e.target.value)} />

          <Divider sx={{ my: 2 }} />
          <Typography variant="subtitle1" gutterBottom>Permissions</Typography>

          {/* Permissions agrupadas por modulo */}
          {Object.entries(grouped).map(([moduleName, perms]) => {
            const moduleIds = perms.map((p) => p.id);
            const allChecked = moduleIds.every((id) => selectedPermIds.includes(id));
            const someChecked = moduleIds.some((id) => selectedPermIds.includes(id));

            return (
              <Box key={moduleName} sx={{ mb: 2 }}>
                {/* Checkbox "selecionar todos" do modulo */}
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={allChecked}
                      indeterminate={someChecked && !allChecked}  // Estado intermediario
                      onChange={() => toggleModule(perms)}
                    />
                  }
                  label={<Typography fontWeight="bold">{moduleName}</Typography>}
                />
                {/* Checkboxes individuais das permissions */}
                <FormGroup sx={{ pl: 4 }}>
                  {perms.map((perm) => (
                    <FormControlLabel
                      key={perm.id}
                      control={
                        <Checkbox
                          checked={selectedPermIds.includes(perm.id)}
                          onChange={() => togglePerm(perm.id)}
                        />
                      }
                      label={`${perm.name} ${perm.description ? `— ${perm.description}` : ''}`}
                    />
                  ))}
                </FormGroup>
              </Box>
            );
          })}

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button type="submit" variant="contained" disabled={loading}>
              {loading ? 'Salvando...' : 'Salvar'}
            </Button>
            <Button variant="outlined" onClick={() => navigate('/roles')}>Cancelar</Button>
          </Box>
        </form>
      </Paper>
    </Box>
  );
}
```

#### RolesList

Crie `src/pages/Roles/RolesList.tsx`:

```typescript
import { useState } from 'react';
import {
  Box, Typography, Button, TextField, IconButton, Stack, Chip,
  Dialog, DialogTitle, DialogContent, DialogActions,
} from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import { Add, Edit, Delete, FilterAltOff } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useServerDataGrid } from '../../hooks/useServerDataGrid';
import { rolesApi } from '../../api/roles.api';
import type { RoleFilter } from '../../types/role.types';

/**
 * RolesList — listagem de roles (admin only).
 *
 * DIFERENCIAIS em relacao as listas CRUD:
 * 1. Coluna "Permissions" que renderiza chips com o nome de cada permission
 *    - Mostra no maximo 5 chips para nao estourar a linha
 *    - Se tem mais de 5, exibe um chip "+N" indicando quantas faltam
 * 2. Coluna "Descricao" com o texto descritivo do role
 * 3. Filtro simples apenas por nome
 */
export default function RolesList() {
  const navigate = useNavigate();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const {
    rows, rowCount, loading,
    paginationModel, setPaginationModel,
    sortModel, setSortModel,
    filters, setFilters, resetFilters,
    refetch,
  } = useServerDataGrid<RoleFilter>({
    fetchFn: rolesApi.getAll,
    initialFilters: { name: '' },
  });

  const columns: GridColDef[] = [
    { field: 'name', headerName: 'Nome', width: 150 },
    { field: 'description', headerName: 'Descricao', flex: 1 },
    {
      /**
       * Coluna de permissions — renderiza cada permission como um Chip.
       *
       * O backend retorna: { ..., permissions: [{ id, name, ... }, ...] }
       *
       * Para evitar que a celula fique muito larga quando o role tem muitas
       * permissions (ex: admin com 24), limitamos a exibicao a 5 chips.
       * Se houver mais, mostramos um chip extra "+N" com a quantidade restante.
       *
       * Exemplo visual para admin (24 permissions):
       *   [users.create] [users.view] [users.edit] [users.delete] [categories.create] [+19]
       */
      field: 'permissions', headerName: 'Permissions', flex: 2, sortable: false,
      renderCell: ({ value }) => (
        <Stack direction="row" spacing={0.5} flexWrap="wrap" sx={{ py: 0.5 }}>
          {value?.slice(0, 5).map((p: any) => (
            <Chip key={p.id} label={p.name} size="small" variant="outlined" />
          ))}
          {/* Chip "+N" — so aparece se tem mais de 5 permissions */}
          {value?.length > 5 && (
            <Chip label={`+${value.length - 5}`} size="small" color="primary" />
          )}
        </Stack>
      ),
    },
    {
      field: 'createdAt', headerName: 'Criado em', width: 150,
      renderCell: ({ value }) => new Date(value).toLocaleDateString('pt-BR'),
    },
    {
      field: 'actions', headerName: 'Acoes', width: 120, sortable: false,
      renderCell: ({ row }) => (
        <Stack direction="row" spacing={1}>
          <IconButton size="small" onClick={() => navigate(`/roles/${row.id}/edit`)}>
            <Edit fontSize="small" />
          </IconButton>
          <IconButton size="small" color="error" onClick={() => setDeleteId(row.id)}>
            <Delete fontSize="small" />
          </IconButton>
        </Stack>
      ),
    },
  ];

  const handleDelete = async () => {
    if (!deleteId) return;
    await rolesApi.delete(deleteId);
    setDeleteId(null);
    refetch();
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h5">Roles</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/roles/new')}>
          Nova Role
        </Button>
      </Box>

      <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
        <TextField label="Nome" size="small" value={filters.name}
          onChange={(e) => setFilters({ ...filters, name: e.target.value })} />
        <IconButton onClick={resetFilters} title="Limpar filtros">
          <FilterAltOff />
        </IconButton>
      </Stack>

      <DataGrid
        rows={rows} columns={columns} rowCount={rowCount} loading={loading}
        pageSizeOptions={[5, 10, 25]}
        paginationModel={paginationModel} onPaginationModelChange={setPaginationModel}
        sortModel={sortModel} onSortModelChange={setSortModel}
        paginationMode="server" sortingMode="server"
        disableRowSelectionOnClick
        getRowHeight={() => 'auto'}   // Permite que a linha cresça para exibir os chips
      />

      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)}>
        <DialogTitle>Confirmar exclusao</DialogTitle>
        <DialogContent>
          Tem certeza que deseja excluir esta role? Usuarios que possuem apenas esta role
          ficarao sem permissoes.
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)}>Cancelar</Button>
          <Button onClick={handleDelete} color="error" variant="contained">Excluir</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
```

#### PermissionsList

Crie `src/pages/Permissions/PermissionsList.tsx`:

```typescript
import { useState } from 'react';
import {
  Box, Typography, Button, TextField, IconButton, Stack,
  Dialog, DialogTitle, DialogContent, DialogActions,
} from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import { Add, Edit, Delete, FilterAltOff } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useServerDataGrid } from '../../hooks/useServerDataGrid';
import { permissionsApi } from '../../api/permission.api';
import type { PermissionFilter } from '../../types/permission.types';

/**
 * PermissionsList — listagem de permissions (admin only).
 *
 * Esta eh a lista mais simples do projeto:
 * - Apenas 2 colunas de dados: name e description
 * - Apenas 1 filtro: name
 * - Sem colunas com renderCell complexo (sem chips, sem relacoes)
 *
 * Permissions sao o nivel mais granular do ACL e seguem a convencao
 * "modulo.acao" (ex: "users.create", "products.delete").
 */
export default function PermissionsList() {
  const navigate = useNavigate();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const {
    rows, rowCount, loading,
    paginationModel, setPaginationModel,
    sortModel, setSortModel,
    filters, setFilters, resetFilters,
    refetch,
  } = useServerDataGrid<PermissionFilter>({
    fetchFn: permissionsApi.getAll,
    initialFilters: { name: '' },
  });

  const columns: GridColDef[] = [
    {
      /** Nome da permission no formato "modulo.acao" (ex: users.create) */
      field: 'name', headerName: 'Nome', flex: 1,
    },
    {
      /** Descricao legivel (ex: "Permite criar usuarios") */
      field: 'description', headerName: 'Descricao', flex: 2,
    },
    {
      field: 'createdAt', headerName: 'Criado em', width: 150,
      renderCell: ({ value }) => new Date(value).toLocaleDateString('pt-BR'),
    },
    {
      field: 'actions', headerName: 'Acoes', width: 120, sortable: false,
      renderCell: ({ row }) => (
        <Stack direction="row" spacing={1}>
          <IconButton size="small" onClick={() => navigate(`/permissions/${row.id}/edit`)}>
            <Edit fontSize="small" />
          </IconButton>
          <IconButton size="small" color="error" onClick={() => setDeleteId(row.id)}>
            <Delete fontSize="small" />
          </IconButton>
        </Stack>
      ),
    },
  ];

  const handleDelete = async () => {
    if (!deleteId) return;
    await permissionsApi.delete(deleteId);
    setDeleteId(null);
    refetch();
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h5">Permissions</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/permissions/new')}>
          Nova Permission
        </Button>
      </Box>

      <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
        <TextField label="Nome" size="small" value={filters.name}
          onChange={(e) => setFilters({ ...filters, name: e.target.value })} />
        <IconButton onClick={resetFilters} title="Limpar filtros">
          <FilterAltOff />
        </IconButton>
      </Stack>

      <DataGrid
        rows={rows} columns={columns} rowCount={rowCount} loading={loading}
        pageSizeOptions={[5, 10, 25]}
        paginationModel={paginationModel} onPaginationModelChange={setPaginationModel}
        sortModel={sortModel} onSortModelChange={setSortModel}
        paginationMode="server" sortingMode="server"
        disableRowSelectionOnClick
      />

      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)}>
        <DialogTitle>Confirmar exclusao</DialogTitle>
        <DialogContent>
          Tem certeza que deseja excluir esta permission? Roles que usam esta permission
          perderao esse acesso.
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)}>Cancelar</Button>
          <Button onClick={handleDelete} color="error" variant="contained">Excluir</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
```

#### PermissionForm

Crie `src/pages/Permissions/PermissionForm.tsx`:

```typescript
import { useState, useEffect } from 'react';
import {
  Box, Paper, TextField, Button, Typography, Alert,
} from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { permissionsApi } from '../../api/permission.api';

/**
 * PermissionForm — formulario de criacao/edicao de permissions (admin only).
 *
 * Este eh o formulario mais simples do projeto — apenas 2 campos:
 * 1. name  — Nome tecnico no formato "modulo.acao" (ex: "users.create")
 * 2. description — Descricao legivel para humanos (ex: "Permite criar usuarios")
 *
 * DIFERENCAS em relacao ao CategoryForm:
 * - Nao tem Switch isActive (permissions nao podem ser desativadas)
 * - Tem helperText nos campos para guiar o usuario na convencao de nomes
 * - Apenas 2 campos (CategoryForm tem 3: name, description, isActive)
 *
 * CONVENCAO DE NOMES:
 * As permissions seguem o padrao "modulo.acao", onde:
 * - modulo: nome do modulo no plural (users, categories, products, operations, roles, permissions)
 * - acao: create, view, edit, delete
 * Exemplos: "users.create", "products.delete", "categories.view"
 */
export default function PermissionForm() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  /** Se editando, carrega os dados da permission existente */
  useEffect(() => {
    if (id) {
      permissionsApi.getById(id).then((permission) => {
        setName(permission.name);
        setDescription(permission.description || '');
      });
    }
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isEdit) {
        await permissionsApi.update(id!, { name, description });
      } else {
        await permissionsApi.create({ name, description });
      }
      navigate('/permissions');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao salvar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box maxWidth={600}>
      <Typography variant="h5" gutterBottom>
        {isEdit ? 'Editar Permission' : 'Nova Permission'}
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper sx={{ p: 3 }}>
        <form onSubmit={handleSubmit}>
          {/**
           * Campo nome — com placeholder e helperText para guiar o usuario.
           * helperText aparece abaixo do campo como texto de ajuda.
           * placeholder aparece dentro do campo quando vazio (texto cinza).
           */}
          <TextField label="Nome" fullWidth required margin="normal"
            placeholder="modulo.acao (ex: categories.create)"
            value={name} onChange={(e) => setName(e.target.value)}
            helperText="Convencao: modulo.acao — ex: users.create, products.delete"
          />

          <TextField label="Descricao" fullWidth margin="normal"
            value={description} onChange={(e) => setDescription(e.target.value)}
            helperText="Descricao legivel — ex: Permite criar categorias"
          />

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button type="submit" variant="contained" disabled={loading}>
              {loading ? 'Salvando...' : 'Salvar'}
            </Button>
            <Button variant="outlined" onClick={() => navigate('/permissions')}>Cancelar</Button>
          </Box>
        </form>
      </Paper>
    </Box>
  );
}
```

### 5.13 Rotas da aplicacao (App.tsx)

Crie `src/App.tsx`:

```typescript
import { Routes, Route } from 'react-router-dom';
import MainLayout from './components/Layout/MainLayout';
import PrivateRoute from './components/Guards/PrivateRoute';
import RoleRoute from './components/Guards/RoleRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import CategoriesList from './pages/Categories/CategoriesList';
import CategoryForm from './pages/Categories/CategoryForm';
import ProductsList from './pages/Products/ProductsList';
import ProductForm from './pages/Products/ProductForm';
import OperationsList from './pages/Operations/OperationsList';
import OperationsForm from './pages/Operations/OperationsForm';
import UsersList from './pages/Users/UsersList';
import UserForm from './pages/Users/UserForm';
import RolesList from './pages/Roles/RolesList';
import RoleForm from './pages/Roles/RoleForm';
import PermissionsList from './pages/Permissions/PermissionsList';
import PermissionForm from './pages/Permissions/PermissionForm';

/**
 * Componente App — define TODAS as rotas da aplicacao.
 *
 * ESTRUTURA DE PROTECAO (nested routes):
 *
 * /login, /register                    -> PUBLICAS (qualquer um)
 * <PrivateRoute>                        -> Exige autenticacao (JWT valido)
 *   <MainLayout>                        -> Header + Sidebar + Outlet
 *     /                                 -> Dashboard (qualquer autenticado)
 *     /categories, /products            -> Listagem (qualquer autenticado)
 *     <RoleRoute roles={['admin', 'manager']}>
 *       /categories/new, /categories/:id/edit  -> Criar/editar (admin OU manager)
 *       /products/new, /products/:id/edit
 *       /operations/new, /operations/:id/edit
 *     <RoleRoute roles={['admin']}>
 *       /users, /roles, /permissions    -> Gestao ACL (SOMENTE admin)
 */
export default function App() {
  return (
    <Routes>
      {/* ======== ROTAS PUBLICAS ======== */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* ======== ROTAS AUTENTICADAS ======== */}
      {/* PrivateRoute verifica JWT -> se invalido, redireciona para /login */}
      <Route element={<PrivateRoute />}>
        <Route element={<MainLayout />}>

          {/* Dashboard: qualquer usuario autenticado */}
          <Route path="/" element={<Dashboard />} />

          {/* Listagens: qualquer usuario autenticado (inclusive "user" com role basica) */}
          <Route path="/categories" element={<CategoriesList />} />
          <Route path="/operations" element={<OperationsList />} />
          <Route path="/products" element={<ProductsList />} />

          {/* ======== ADMIN + MANAGER: criar/editar ======== */}
          <Route element={<RoleRoute roles={['admin', 'manager']} />}>
            <Route path="/categories/new" element={<CategoryForm />} />
            <Route path="/categories/:id/edit" element={<CategoryForm />} />
            <Route path="/products/new" element={<ProductForm />} />
            <Route path="/products/:id/edit" element={<ProductForm />} />
            <Route path="/operations/new" element={<OperationsForm />} />
            <Route path="/operations/:id/edit" element={<OperationsForm />} />
          </Route>

          {/* ======== SOMENTE ADMIN: gestao de ACL ======== */}
          <Route element={<RoleRoute roles={['admin']} />}>
            <Route path="/users" element={<UsersList />} />
            <Route path="/users/new" element={<UserForm />} />
            <Route path="/users/:id/edit" element={<UserForm />} />
            <Route path="/roles" element={<RolesList />} />
            <Route path="/roles/new" element={<RoleForm />} />
            <Route path="/roles/:id/edit" element={<RoleForm />} />
            <Route path="/permissions" element={<PermissionsList />} />
            <Route path="/permissions/new" element={<PermissionForm />} />
            <Route path="/permissions/:id/edit" element={<PermissionForm />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}
```

Crie `src/main.tsx`:

```typescript
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import App from './App';

/**
 * Ponto de entrada do frontend.
 *
 * HIERARQUIA DE PROVIDERS (de fora pra dentro):
 * 1. StrictMode         -> Ativa verificacoes extras de desenvolvimento (React)
 * 2. ThemeProvider       -> Gerencia dark/light mode (MUI)
 * 3. LocalizationProvider -> Configura biblioteca de datas para DatePicker (dayjs)
 * 4. BrowserRouter       -> Habilita roteamento SPA (History API do browser)
 * 5. AuthProvider        -> Gerencia autenticacao (user, token, login, logout)
 * 6. App                 -> Componente raiz com todas as rotas
 */
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <BrowserRouter>
          <AuthProvider>
            <App />
          </AuthProvider>
        </BrowserRouter>
      </LocalizationProvider>
    </ThemeProvider>
  </StrictMode>,
);
```

---

### Checkpoint 3: Aplicacao completa

O frontend esta pronto! Agora vamos subir todos os 3 servicos juntos e testar a aplicacao de ponta a ponta.

```bash
# Para os containers anteriores (se estiverem rodando)
docker compose down

# Sobe tudo: postgres + backend + frontend
docker compose up --build

# Aguarde ate ver nos logs:
#   backend-1   | Nest application successfully started
#   frontend-1  | VITE vX.X.X ready in XXXms
```

Se o banco foi resetado (voce usou `down -v` ou e a primeira vez), rode o seed em outro terminal:

```bash
docker compose exec backend npx tsx src/database/seed.ts
```

Agora abra o browser e teste:

**1. Login** — Acesse http://localhost:5173/login
   - Email: `admin@example.com` | Senha: `123456`
   - Deve redirecionar para o Dashboard

**2. Navegacao** — Verifique o sidebar:
   - Dashboard, Categories, Products, Operations, Users, Roles, Permissions (admin ve tudo)

**3. CRUD** — Crie uma categoria:
   - Clique em Categories → botao "Novo" → preencha nome e descricao → Salvar
   - A categoria deve aparecer na lista

**4. ACL** — Teste diferentes perfis de acesso:
   - Faca logout e entre como `user@example.com` / `123456`
   - O sidebar NAO deve mostrar Users, Roles e Permissions
   - Os botoes de criar/editar/excluir devem estar ocultos

**5. Swagger** — Acesse http://localhost:3000/docs
   - Documentacao interativa com todos os endpoints

Parabens! A aplicacao esta completa e funcionando. As secoes a seguir sao de referencia.

---

## 6. Referencia Rapida

### Docker Compose (subir tudo)

```bash
docker compose up --build          # Sobe postgres + backend + frontend
docker compose exec backend npx tsx src/database/seed.ts   # Popula o banco (apenas na 1a vez)
docker compose down                # Para tudo (sem -v para manter dados)
```

| Servico | URL | Descricao |
|---------|-----|-----------|
| Frontend | http://localhost:5173 | Aplicacao React (SPA) |
| Backend API | http://localhost:3000/api | Endpoints REST |
| Swagger | http://localhost:3000/docs | Documentacao interativa da API |

### Desenvolvimento local (sem Docker no backend/frontend)

```bash
# Terminal 1 — Banco de dados
docker compose up postgres

# Terminal 2 — Backend
cd backend && npm install && npm run seed && npm run start:dev

# Terminal 3 — Frontend
cd frontend && npm install && npm run dev
```

> **Nota**: Nao use `docker compose down -v` — a flag `-v` apaga volumes, incluindo todos os dados do PostgreSQL.

---

## 7. Credenciais de Teste

Credenciais criadas pelo seed (veja Checkpoint 2 para detalhes de teste):

| Email | Senha | Role | Acesso | Permissions |
|-------|-------|------|--------|-------------|
| `admin@example.com` | `123456` | admin | **Acesso total** | Todas as 24 permissions (6 modulos x 4 acoes) |
| `manager@example.com` | `123456` | manager | Categorias + Produtos + Operacoes | 12 permissions (CRUD de 3 modulos) |
| `user@example.com` | `123456` | user | **Somente leitura** | 3 permissions (view de categorias, produtos e operacoes) |

**Como testar os diferentes niveis de acesso:**

1. Faca login como `user@example.com` — veja que o sidebar NAO mostra Users/Roles/Permissions e os botoes de criar/editar/excluir ficam ocultos
2. Faca login como `manager@example.com` — veja que pode criar/editar/excluir categorias, produtos e operacoes, mas NAO pode acessar Users/Roles/Permissions
3. Faca login como `admin@example.com` — acesso total a todos os modulos

---

## 8. Diagrama do Banco de Dados

```
┌──────────────────┐       ┌────────────────────┐       ┌──────────────────┐
│   permissions    │       │  role_permissions   │       │      roles       │
│   (24 registros) │       │  (tabela pivot)     │       │   (3 registros)  │
├──────────────────┤       ├────────────────────┤       ├──────────────────┤
│ id (PK, UUID)    │◄──────│ permission_id (FK)  │       │ id (PK, UUID)    │
│ name (unique)    │       │ role_id (FK)        │──────►│ name (unique)    │
│ description      │       └────────────────────┘       │ description      │
│ createdAt        │                                    │ createdAt        │
│ updatedAt        │                                    │ updatedAt        │
└──────────────────┘                                    └────────┬─────────┘
                                                                 │
                             ┌────────────────────┐              │
                             │    user_roles      │              │
                             │   (tabela pivot)   │              │
                             ├────────────────────┤              │
                             │ user_id (FK)       │       ┌──────┴─────────┐
                             │ role_id (FK)       │──────►│     users      │
                             └────────────────────┘       │  (3 registros) │
                                                          ├──────────────────┤
                                                          │ id (PK, UUID)    │
                                                          │ name             │
                                                          │ email (unique)   │
                                                          │ password (hidden)│
                                                          │ isActive         │
                                                          │ createdAt        │
                                                          │ updatedAt        │
                                                          └──────────────────┘

┌──────────────────┐       ┌──────────────────┐       ┌──────────────────┐
│   categories     │       │    products      │       │   operations     │
│  (6 registros)   │       │  (6 registros)   │       │                  │
├──────────────────┤       ├──────────────────┤       ├──────────────────┤
│ id (PK, UUID)    │◄──FK──│ categoryId (FK)  │       │ id (PK, UUID)    │
│ name (unique)    │       │ id (PK, UUID)    │       │ name             │
│ description      │       │ name             │       │ status           │
│ isActive         │       │ description      │       │ createdAt        │
│ createdAt        │       │ price (decimal)  │       │ updatedAt        │
│ updatedAt        │       │ isActive         │       └──────────────────┘
└──────────────────┘       │ createdAt        │
                           │ updatedAt        │
                           └──────────────────┘
```

**Tabelas pivot (ManyToMany):**
- `role_permissions` — Liga roles a permissions. Uma role pode ter N permissions. Uma permission pode estar em N roles.
- `user_roles` — Liga users a roles. Um user pode ter N roles. Uma role pode pertencer a N users.

**Relacoes diretas (ManyToOne/OneToMany):**
- `products.categoryId -> categories.id` — Um produto pertence a UMA categoria. Uma categoria tem N produtos.

---

## 9. Endpoints da API

Todos os endpoints usam o prefixo `/api`. Exemplo: `GET http://localhost:3000/api/categories`.

### Auth — `/api/auth`

| Metodo | Rota | Acesso | Descricao | Body/Params |
|--------|------|--------|-----------|-------------|
| POST | `/register` | Publico | Registrar usuario | `{ name, email, password }` |
| POST | `/login` | Publico | Login (retorna JWT) | `{ email, password }` |
| GET | `/profile` | Autenticado | Dados do usuario logado | - |

### Categories — `/api/categories`

| Metodo | Rota | Acesso | Descricao | Body/Params |
|--------|------|--------|-----------|-------------|
| GET | `/` | Autenticado | Listar com paginacao e filtros | `?page=1&limit=10&name=&isActive=` |
| GET | `/:id` | Autenticado | Detalhe por ID | - |
| POST | `/` | Admin, Manager | Criar | `{ name, description?, isActive? }` |
| PATCH | `/:id` | Admin, Manager | Atualizar | `{ name?, description?, isActive? }` |
| DELETE | `/:id` | Admin, Manager | Remover | - |

### Products — `/api/products`

| Metodo | Rota | Acesso | Descricao | Body/Params |
|--------|------|--------|-----------|-------------|
| GET | `/` | Autenticado | Listar com paginacao e filtros | `?page=1&limit=10&name=&categoryId=&priceMin=&priceMax=` |
| GET | `/:id` | Autenticado | Detalhe (inclui categoria) | - |
| POST | `/` | Admin, Manager | Criar | `{ name, price, categoryId, description?, isActive? }` |
| PATCH | `/:id` | Admin, Manager | Atualizar | `{ name?, price?, categoryId?, description?, isActive? }` |
| DELETE | `/:id` | Admin, Manager | Remover | - |

### Operations — `/api/operations`

| Metodo | Rota | Acesso | Descricao | Body/Params |
|--------|------|--------|-----------|-------------|
| GET | `/` | Autenticado | Listar com paginacao e filtros | `?page=1&limit=10&name=&status=` |
| GET | `/:id` | Autenticado | Detalhe | - |
| POST | `/` | Admin, Manager | Criar | `{ name, status? }` |
| PATCH | `/:id` | Admin, Manager | Atualizar | `{ name?, status? }` |
| DELETE | `/:id` | Admin, Manager | Remover | - |

### Users — `/api/users`

| Metodo | Rota | Acesso | Descricao | Body/Params |
|--------|------|--------|-----------|-------------|
| GET | `/` | Admin | Listar com paginacao e filtros | `?page=1&limit=10&name=&email=&role=&isActive=` |
| GET | `/:id` | Admin | Detalhe (inclui roles e permissoes) | - |
| POST | `/` | Admin | Criar usuario | `{ name, email, password, roleIds? }` |
| PATCH | `/:id` | Admin | Atualizar (nome, roles, status) | `{ name?, isActive?, roleIds? }` |
| DELETE | `/:id` | Admin | Desativar (soft delete) | - |

### Roles — `/api/roles`

| Metodo | Rota | Acesso | Descricao | Body/Params |
|--------|------|--------|-----------|-------------|
| GET | `/` | Autenticado | Listar roles com paginacao | `?page=1&limit=10&name=` |
| GET | `/:id` | Autenticado | Detalhe (inclui permissoes) | - |
| POST | `/` | Admin | Criar role | `{ name, description?, permissionIds? }` |
| PATCH | `/:id` | Admin | Atualizar role e permissoes | `{ name?, description?, permissionIds? }` |
| DELETE | `/:id` | Admin | Remover role | - |

### Permissions — `/api/permissions`

| Metodo | Rota | Acesso | Descricao | Body/Params |
|--------|------|--------|-----------|-------------|
| GET | `/` | Autenticado | Listar permissoes | `?page=1&limit=10&name=` |
| GET | `/:id` | Autenticado | Detalhe | - |
| POST | `/` | Admin | Criar permissao | `{ name, description? }` |
| PATCH | `/:id` | Admin | Atualizar permissao | `{ name?, description? }` |
| DELETE | `/:id` | Admin | Remover permissao | - |

---

## 10. Fluxo de Autenticacao e Autorizacao

### Registro e Login

```
1. REGISTRO (POST /api/auth/register)
   Cliente envia: { name: "Novo", email: "novo@email.com", password: "123456" }
     |
     v
   Backend: bcrypt.hash("123456", 12)  ->  "$2b$12$xK8v..."  (hash irreversivel)
     |
     v
   Salva no banco: { name, email, password: "$2b$12$xK8v..." }
     |
     v
   Retorna: { id, name, email }  (SEM password, SEM token)
   O usuario deve fazer login separadamente.

2. LOGIN (POST /api/auth/login)
   Cliente envia: { email: "admin@example.com", password: "123456" }
     |
     v
   Backend busca usuario por email (COM password, via .addSelect)
     |
     v
   bcrypt.compare("123456", "$2b$12$xK8v...")  ->  true (senha correta)
     |
     v
   Gera JWT: jwt.sign({ sub: "uuid", email: "admin@example.com" }, SECRET, { expiresIn: "1d" })
     |
     v
   Retorna: { accessToken: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." }

3. FRONTEND salva o token:
   localStorage.setItem('token', 'eyJhbG...');
   Chama GET /api/auth/profile para carregar dados do usuario
```

### Request Autenticada (passo a passo)

```
Frontend envia: GET /api/users
Headers: { Authorization: "Bearer eyJhbGciOi..." }
  │
  ▼
┌─────────────────────────────────────────┐
│ ETAPA 1: JwtAuthGuard                  │
│                                         │
│ Verifica: rota tem @Public()?           │
│   - SIM -> Permite acesso sem token     │
│   - NAO -> Prossegue para validacao JWT │
│                                         │
│ Delega para Passport: valida assinatura │
│ do JWT com JWT_SECRET. Se invalido ou   │
│ expirado -> 401 Unauthorized            │
└─────────────────┬───────────────────────┘
                  │ Token valido
                  ▼
┌─────────────────────────────────────────┐
│ ETAPA 2: JwtStrategy.validate()        │
│                                         │
│ Recebe payload decodificado:            │
│   { sub: "uuid-123", email: "admin@.." }│
│                                         │
│ Busca usuario no banco COM roles e      │
│ permissions (3 tabelas via JOIN).        │
│                                         │
│ Faz "flatten" das permissions:           │
│   roles[0].permissions -> Set            │
│   roles[1].permissions -> Set            │
│   Resultado: ["users.view", "users.     │
│   create", "categories.view", ...]       │
│                                         │
│ Retorna objeto que vira req.user:        │
│   { id, email, name, roles, permissions }│
└─────────────────┬───────────────────────┘
                  │ req.user preenchido
                  ▼
┌─────────────────────────────────────────┐
│ ETAPA 3: RolesGuard                    │
│                                         │
│ Le metadados da rota:                   │
│   @Roles('admin') -> requiredRoles      │
│   @Permissions() -> requiredPermissions │
│                                         │
│ Verifica:                               │
│   - Sem decorators -> PERMITE           │
│   - Com @Roles -> user tem a role?      │
│   - Com @Permissions -> user tem a perm?│
│                                         │
│ Se nenhum criterio atendido -> 403      │
└─────────────────┬───────────────────────┘
                  │ Autorizado
                  ▼
┌─────────────────────────────────────────┐
│ ETAPA 4: Controller -> Service -> DB   │
│                                         │
│ UsersController.findAll()               │
│   -> UsersService.findAll(filter)       │
│     -> QueryBuilder + paginate()        │
│       -> SQL: SELECT * FROM users ...   │
│                                         │
│ Retorna: { data: [...], total, page }   │
└─────────────────────────────────────────┘
```

### Permissoes por Role (resumo)

| Role | users | categories | products | operations | roles | permissions |
|------|-------|------------|----------|------------|-------|-------------|
| **admin** | CRUD | CRUD | CRUD | CRUD | CRUD | CRUD |
| **manager** | - | CRUD | CRUD | CRUD | - | - |
| **user** | - | view | view | view | - | - |

---

## 11. Dicas e Notas Importantes

### Swagger carregando infinitamente

Verifique que `@nestjs/swagger` esta instalado e que o caminho nao usa o prefixo global:
```typescript
// CORRETO — sem prefixo /api:
SwaggerModule.setup('docs', app, document);
// Acesse em: http://localhost:3000/docs
```

### Erro `401 Unauthorized` em todas as rotas

O token JWT nao esta sendo enviado ou expirou:
1. Faca login via POST `/api/auth/login` (credenciais na secao 7)
2. Envie o token no header: `Authorization: Bearer <token>`
3. O frontend faz isso automaticamente via interceptor do Axios (secao 5.2)

### Erro `ECONNREFUSED` ao conectar no banco

O PostgreSQL ainda nao estava pronto. O `docker-compose.yml` ja usa `depends_on` com `condition: service_healthy` para evitar isso. Se acontecer fora do Docker, aguarde o Postgres iniciar antes de subir o backend.

### Checklist de verificacao rapida

Se algo nao funcionar, verifique nesta ordem:

| # | O que verificar | Como verificar |
|---|----------------|----------------|
| 1 | Containers rodando | `docker compose ps` (todos com status "Up") |
| 2 | Backend respondendo | `curl http://localhost:3000/api` (deve retornar 404, nao timeout) |
| 3 | Seed executado | `docker compose exec postgres psql -U postgres -d nestreact -c "SELECT count(*) FROM users;"` (deve retornar 3+) |
| 4 | Frontend respondendo | Abrir `http://localhost:5173/login` no browser |
| 5 | VITE_API_URL correto | Arquivo `frontend/.env` deve conter `VITE_API_URL=http://localhost:3000/api` |
