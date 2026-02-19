# NestReact - Tutorial Completo

Tutorial passo a passo para construir uma aplicacao fullstack com **NestJS** (backend), **React + Vite** (frontend), **PostgreSQL** (banco de dados) e **Docker** (infraestrutura). Inclui sistema completo de **ACL** (Access Control List) com Roles e Permissions.

---

## Indice

1. [Pre-requisitos](#1-pre-requisitos)
2. [Estrutura do Projeto](#2-estrutura-do-projeto)
3. [Configuracao do Docker](#3-configuracao-do-docker)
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
5. [Frontend - React + Vite + MUI](#5-frontend---react--vite--mui)
   - 5.1 [Criando o projeto](#51-criando-o-projeto)
   - 5.2 [Configuracao do Axios](#52-configuracao-do-axios)
   - 5.3 [Types (tipagens)](#53-types-tipagens)
   - 5.4 [API Services](#54-api-services)
   - 5.5 [Contexts (Auth e Theme)](#55-contexts-auth-e-theme)
   - 5.6 [Hooks customizados](#56-hooks-customizados)
   - 5.7 [Guards de rota](#57-guards-de-rota)
   - 5.8 [Layout (Header, Sidebar, MainLayout)](#58-layout-header-sidebar-mainlayout)
   - 5.9 [Paginas de autenticacao](#59-paginas-de-autenticacao)
   - 5.10 [Paginas CRUD (Categories, Products, Operations)](#510-paginas-crud-categories-products-operations)
   - 5.11 [Paginas ACL (Users, Roles, Permissions)](#511-paginas-acl-users-roles-permissions)
   - 5.12 [Rotas da aplicacao (App.tsx)](#512-rotas-da-aplicacao-apptsx)
6. [Executando a Aplicacao](#6-executando-a-aplicacao)
7. [Credenciais de Teste](#7-credenciais-de-teste)
8. [Diagrama do Banco de Dados](#8-diagrama-do-banco-de-dados)
9. [Endpoints da API](#9-endpoints-da-api)
10. [Fluxo de Autenticacao e Autorizacao](#10-fluxo-de-autenticacao-e-autorizacao)

---

## 1. Pre-requisitos

Instale as ferramentas abaixo antes de comecar:

| Ferramenta | Versao minima | Para que serve |
|------------|--------------|----------------|
| **Node.js** | 20.x | Runtime JavaScript |
| **npm** | 9.x | Gerenciador de pacotes |
| **Docker** | 24.x | Containers |
| **Docker Compose** | 2.x | Orquestracao de containers |
| **Git** | 2.x | Controle de versao |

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
├── docker-compose.yml          # Orquestracao dos containers
├── .env                        # Variaveis de ambiente
├── .gitignore
│
├── backend/                    # API NestJS
│   ├── Dockerfile
│   ├── package.json
│   ├── tsconfig.json
│   ├── nest-cli.json
│   └── src/
│       ├── main.ts             # Ponto de entrada
│       ├── app.module.ts       # Modulo raiz
│       ├── config/
│       │   └── database.config.ts
│       ├── database/
│       │   └── seed.ts         # Dados iniciais
│       ├── common/             # Codigo compartilhado
│       │   ├── decorators/     # @Public, @Roles, @Permissions
│       │   ├── guards/         # JwtAuthGuard, RolesGuard
│       │   ├── dto/            # PaginationQueryDto
│       │   ├── helpers/        # paginate()
│       │   └── interfaces/     # PaginatedResult
│       ├── auth/               # Autenticacao JWT
│       ├── users/              # CRUD de usuarios
│       ├── roles/              # CRUD de roles
│       ├── permissions/        # CRUD de permissoes
│       ├── categories/         # CRUD de categorias
│       ├── products/           # CRUD de produtos
│       └── operations/         # CRUD de operacoes
│
└── frontend/                   # SPA React
    ├── Dockerfile
    ├── package.json
    ├── vite.config.ts
    ├── index.html
    └── src/
        ├── main.tsx            # Ponto de entrada
        ├── App.tsx             # Rotas
        ├── api/                # Servicos HTTP (axios)
        ├── types/              # Tipagens TypeScript
        ├── contexts/           # AuthContext, ThemeContext
        ├── hooks/              # useAuth, useServerDataGrid
        ├── components/
        │   ├── Guards/         # PrivateRoute, RoleRoute
        │   ├── Layout/         # Header, Sidebar, MainLayout
        │   └── Shared/         # ConfirmDialog
        └── pages/              # Todas as paginas da aplicacao
```

---

## 3. Configuracao do Docker

### 3.1 Arquivo `.env` (raiz do projeto)

Crie na raiz do projeto:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=nestreact

JWT_SECRET=nestreact-jwt-secret-change-in-production-2024
JWT_EXPIRES_IN=1d

BACKEND_PORT=3000
VITE_API_URL=http://localhost:3000/api
```

### 3.2 Arquivo `docker-compose.yml`

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: ${DB_NAME:-nestreact}
      POSTGRES_USER: ${DB_USER:-postgres}
      POSTGRES_PASSWORD: ${DB_PASSWORD:-postgres}
    ports:
      - '5432:5432'
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ['CMD-SHELL', 'pg_isready -U ${DB_USER:-postgres}']
      interval: 5s
      timeout: 5s
      retries: 5

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - '3000:3000'
    environment:
      DB_HOST: postgres
      DB_PORT: 5432
      DB_USER: ${DB_USER:-postgres}
      DB_PASSWORD: ${DB_PASSWORD:-postgres}
      DB_NAME: ${DB_NAME:-nestreact}
      JWT_SECRET: ${JWT_SECRET:-nestreact-jwt-secret-change-in-production-2024}
      JWT_EXPIRES_IN: ${JWT_EXPIRES_IN:-1d}
    depends_on:
      postgres:
        condition: service_healthy
    volumes:
      - ./backend:/app
      - /app/node_modules

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    ports:
      - '5173:5173'
    environment:
      VITE_API_URL: http://localhost:3000/api
    volumes:
      - ./frontend:/app
      - /app/node_modules
    depends_on:
      - backend

volumes:
  pgdata:
```

**O que cada servico faz:**

- **postgres**: Banco de dados PostgreSQL 16. Os dados persistem no volume `pgdata`.
- **backend**: API NestJS na porta 3000. Espera o postgres ficar healthy antes de subir.
- **frontend**: SPA React na porta 5173. Depende do backend.

### 3.3 Arquivo `.gitignore`

```
node_modules/
dist/
.env
*.log
.DS_Store
coverage/
```

---

## 4. Backend - NestJS

### 4.1 Criando o projeto

```bash
# Instale o CLI do NestJS globalmente
npm install -g @nestjs/cli

# Crie o projeto backend
nest new backend --strict --skip-git

# Entre na pasta
cd backend
```

**Instale as dependencias do projeto:**

```bash
# Producao
npm install @nestjs/config @nestjs/typeorm typeorm pg \
  @nestjs/jwt @nestjs/passport passport passport-jwt \
  @nestjs/swagger bcrypt class-transformer class-validator \
  reflect-metadata rxjs

# Desenvolvimento
npm install -D @types/bcrypt @types/passport-jwt ts-node
```

**Dockerfile do backend** (`backend/Dockerfile`):

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
CMD ["npm", "run", "start:dev"]
```

**tsconfig.json** do backend:

```json
{
  "compilerOptions": {
    "module": "nodenext",
    "moduleResolution": "nodenext",
    "resolvePackageJsonExports": true,
    "esModuleInterop": true,
    "isolatedModules": true,
    "declaration": true,
    "removeComments": true,
    "emitDecoratorMetadata": true,
    "experimentalDecorators": true,
    "allowSyntheticDefaultImports": true,
    "target": "ES2023",
    "sourceMap": true,
    "outDir": "./dist",
    "baseUrl": "./",
    "incremental": true,
    "skipLibCheck": true,
    "strictNullChecks": true,
    "forceConsistentCasingInFileNames": true,
    "noImplicitAny": false,
    "strictBindCallApply": false,
    "noFallthroughCasesInSwitch": false
  }
}
```

> **Nota**: Usamos `"module": "nodenext"` e `"moduleResolution": "nodenext"`, por isso todos os imports usam extensao `.js` (ex: `'./auth.module.js'`).

**nest-cli.json**:

```json
{
  "$schema": "https://json.schemastore.org/nest-cli",
  "collection": "@nestjs/schematics",
  "sourceRoot": "src",
  "compilerOptions": {
    "deleteOutDir": true,
    "plugins": ["@nestjs/swagger"]
  }
}
```

**Adicionar a linha em scripts do package.json**:

```json
"scripts": {
    "build": "nest build",
    "format": "prettier --write \"src/**/*.ts\" \"test/**/*.ts\"",
    "start": "nest start",
    "start:dev": "nest start --watch",
    "start:debug": "nest start --debug --watch",
    "start:prod": "node dist/main",
    "lint": "eslint \"{src,apps,libs,test}/**/*.ts\" --fix",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:cov": "jest --coverage",
    "test:debug": "node --inspect-brk -r tsconfig-paths/register -r ts-node/register node_modules/.bin/jest --runInBand",
    "test:e2e": "jest --config ./test/jest-e2e.json",
    "seed": "npx tsx src/database/seed.ts"
  },
```



### 4.2 Configuracao do banco de dados

Crie `src/config/database.config.ts`:

```typescript
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

export const databaseConfig = (): TypeOrmModuleOptions => ({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'nestreact',
  autoLoadEntities: true,   // Carrega entidades automaticamente dos modulos
  synchronize: true,         // Cria/atualiza tabelas automaticamente (desabilitar em producao!)
});
```

**O que cada opcao faz:**

- `autoLoadEntities: true` — O TypeORM descobre as entidades registradas nos modulos via `TypeOrmModule.forFeature()`.
- `synchronize: true` — Cria as tabelas e colunas automaticamente a partir das entidades. **Nunca use em producao** (use migrations).

### 4.3 Modulo Common (helpers, DTOs, interfaces)

Este modulo contem codigo reutilizado em todos os outros modulos.

#### 4.3.1 Interface `PaginatedResult`

Crie `src/common/interfaces/paginated-result.interface.ts`:

```typescript
export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
```

#### 4.3.2 DTO `PaginationQueryDto`

Crie `src/common/dto/pagination-query.dto.ts`:

```typescript
import { IsOptional, IsInt, Min, Max, IsString, IsIn } from 'class-validator';
import { Type } from 'class-transformer';

export class PaginationQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 10;

  @IsOptional()
  @IsString()
  sortBy?: string = 'createdAt';

  @IsOptional()
  @IsIn(['ASC', 'DESC'])
  sortOrder?: 'ASC' | 'DESC' = 'DESC';
}
```

**Explicacao:**

- `@Type(() => Number)` — Converte strings de query params para numeros (`?page=2` vira `page: 2`).
- Valores default: pagina 1, limite 10, ordenar por `createdAt` descendente.

#### 4.3.3 Helper `paginate()`

Crie `src/common/helpers/pagination.helper.ts`:

```typescript
import { ObjectLiteral, SelectQueryBuilder } from 'typeorm';
import { PaginationQueryDto } from '../dto/pagination-query.dto.js';
import { PaginatedResult } from '../interfaces/paginated-result.interface.js';

export async function paginate<T extends ObjectLiteral>(
  qb: SelectQueryBuilder<T>,
  query: PaginationQueryDto,
  alias: string,
): Promise<PaginatedResult<T>> {
  const page = query.page ?? 1;
  const limit = query.limit ?? 10;
  const sortBy = query.sortBy ?? 'createdAt';
  const sortOrder = query.sortOrder ?? 'DESC';

  qb.orderBy(`${alias}.${sortBy}`, sortOrder);
  qb.skip((page - 1) * limit);
  qb.take(limit);

  const [data, total] = await qb.getManyAndCount();

  return {
    data,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}
```

**Como funciona:** Recebe um QueryBuilder do TypeORM, aplica paginacao e ordenacao, retorna dados + metadados.

#### 4.3.4 Decorators

Crie `src/common/decorators/public.decorator.ts`:

```typescript
import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
```

Rotas marcadas com `@Public()` nao exigem autenticacao JWT.

Crie `src/common/decorators/roles.decorator.ts`:

```typescript
import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);
```

Uso: `@Roles('admin')` — exige que o usuario tenha a role `admin`.

Crie `src/common/decorators/permissions.decorator.ts`:

```typescript
import { SetMetadata } from '@nestjs/common';

export const PERMISSIONS_KEY = 'permissions';
export const Permissions = (...permissions: string[]) => SetMetadata(PERMISSIONS_KEY, permissions);
```

Uso: `@Permissions('categories.create')` — exige que o usuario tenha a permissao `categories.create`.

### 4.4 Modulo de Permissions

Permissions sao as unidades atomicas de autorizacao (ex: `categories.view`, `products.create`).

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

@Entity('permissions')
export class Permission {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  name: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  description: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

#### DTOs

Crie `src/permissions/dto/create-permission.dto.ts`:

```typescript
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreatePermissionDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  description?: string;
}
```

Crie `src/permissions/dto/update-permission.dto.ts`:

```typescript
import { PartialType } from '@nestjs/swagger';
import { CreatePermissionDto } from './create-permission.dto.js';

export class UpdatePermissionDto extends PartialType(CreatePermissionDto) {}
```

`PartialType` torna todos os campos opcionais automaticamente.

Crie `src/permissions/dto/filter-permission.dto.ts`:

```typescript
import { IsOptional, IsString } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';

export class FilterPermissionDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  name?: string;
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

@Injectable()
export class PermissionsService {
  constructor(
    @InjectRepository(Permission)
    private readonly permissionRepo: Repository<Permission>,
  ) {}

  async findAll(query: FilterPermissionDto): Promise<PaginatedResult<Permission>> {
    const qb = this.permissionRepo.createQueryBuilder('permission');
    if (query.name) {
      qb.andWhere('permission.name ILIKE :name', { name: `%${query.name}%` });
    }
    return paginate(qb, query, 'permission');
  }

  async findOne(id: string): Promise<Permission> {
    const permission = await this.permissionRepo.findOne({ where: { id } });
    if (!permission) throw new NotFoundException('Permissao nao encontrada');
    return permission;
  }

  async findByIds(ids: string[]): Promise<Permission[]> {
    return this.permissionRepo.findByIds(ids);
  }

  async create(dto: CreatePermissionDto): Promise<Permission> {
    const exists = await this.permissionRepo.findOne({ where: { name: dto.name } });
    if (exists) throw new ConflictException('Permissao com esse nome ja existe');
    const permission = this.permissionRepo.create(dto);
    return this.permissionRepo.save(permission);
  }

  async update(id: string, dto: UpdatePermissionDto): Promise<Permission> {
    const permission = await this.findOne(id);
    if (dto.name && dto.name !== permission.name) {
      const exists = await this.permissionRepo.findOne({ where: { name: dto.name } });
      if (exists) throw new ConflictException('Permissao com esse nome ja existe');
    }
    Object.assign(permission, dto);
    return this.permissionRepo.save(permission);
  }

  async remove(id: string): Promise<void> {
    const permission = await this.findOne(id);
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

@ApiTags('Permissions')
@ApiBearerAuth()
@Controller('permissions')
export class PermissionsController {
  constructor(private readonly permissionsService: PermissionsService) {}

  @Get()
  findAll(@Query() query: FilterPermissionDto) {
    return this.permissionsService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.permissionsService.findOne(id);
  }

  @Post()
  @Roles('admin')
  create(@Body() dto: CreatePermissionDto) {
    return this.permissionsService.create(dto);
  }

  @Patch(':id')
  @Roles('admin')
  update(@Param('id') id: string, @Body() dto: UpdatePermissionDto) {
    return this.permissionsService.update(id, dto);
  }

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

@Module({
  imports: [TypeOrmModule.forFeature([Permission])],
  controllers: [PermissionsController],
  providers: [PermissionsService],
  exports: [PermissionsService],  // Exporta para o modulo de Roles usar
})
export class PermissionsModule {}
```

### 4.5 Modulo de Roles

Roles agrupam permissions. Um usuario pode ter varias roles (many-to-many).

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

@Entity('roles')
export class Role {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  name: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  description: string;

  @ManyToMany(() => Permission, { eager: false })
  @JoinTable({
    name: 'role_permissions',        // Nome da tabela pivot
    joinColumn: { name: 'role_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'permission_id', referencedColumnName: 'id' },
  })
  permissions: Permission[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

**Conceito importante — `@JoinTable` e tabela pivot:**

A relacao `ManyToMany` entre `Role` e `Permission` cria a tabela `role_permissions` com duas colunas: `role_id` e `permission_id`. Isso permite que uma role tenha N permissions e uma permission esteja em N roles.

#### DTOs

Crie `src/roles/dto/create-role.dto.ts`:

```typescript
import { IsArray, IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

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
  @IsArray()
  @IsUUID('4', { each: true })
  permissionIds?: string[];
}
```

Crie `src/roles/dto/update-role.dto.ts`:

```typescript
import { PartialType } from '@nestjs/swagger';
import { CreateRoleDto } from './create-role.dto.js';

export class UpdateRoleDto extends PartialType(CreateRoleDto) {}
```

Crie `src/roles/dto/filter-role.dto.ts`:

```typescript
import { IsOptional, IsString } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';

export class FilterRoleDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  name?: string;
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
    private readonly permissionsService: PermissionsService,
  ) {}

  async findAll(query: FilterRoleDto): Promise<PaginatedResult<Role>> {
    const qb = this.roleRepo.createQueryBuilder('role')
      .leftJoinAndSelect('role.permissions', 'permission');
    if (query.name) {
      qb.andWhere('role.name ILIKE :name', { name: `%${query.name}%` });
    }
    return paginate(qb, query, 'role');
  }

  async findOne(id: string): Promise<Role> {
    const role = await this.roleRepo.findOne({ where: { id }, relations: ['permissions'] });
    if (!role) throw new NotFoundException('Role nao encontrada');
    return role;
  }

  async create(dto: CreateRoleDto): Promise<Role> {
    const exists = await this.roleRepo.findOne({ where: { name: dto.name } });
    if (exists) throw new ConflictException('Role com esse nome ja existe');
    const role = this.roleRepo.create({ name: dto.name, description: dto.description });
    if (dto.permissionIds?.length) {
      role.permissions = await this.permissionsService.findByIds(dto.permissionIds);
    }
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
    if (dto.permissionIds !== undefined) {
      role.permissions = dto.permissionIds.length
        ? await this.permissionsService.findByIds(dto.permissionIds)
        : [];
    }
    return this.roleRepo.save(role);
  }

  async remove(id: string): Promise<void> {
    const role = await this.findOne(id);
    await this.roleRepo.remove(role);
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
    TypeOrmModule.forFeature([Role]),
    PermissionsModule,   // Importa para usar PermissionsService
  ],
  controllers: [RolesController],
  providers: [RolesService],
  exports: [RolesService],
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

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'varchar', unique: true, length: 255 })
  email: string;

  @Column({ type: 'varchar', select: false })
  password: string;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @ManyToMany(() => Role, { eager: false })
  @JoinTable({
    name: 'user_roles',              // Tabela pivot
    joinColumn: { name: 'user_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'role_id', referencedColumnName: 'id' },
  })
  roles: Role[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

**Pontos importantes:**

- `select: false` no `password` — Nunca retorna a senha em queries normais. Precisamos usar `addSelect('user.password')` quando necessario (no login).
- `@JoinTable({ name: 'user_roles' })` — Cria a tabela pivot `user_roles`.

#### DTOs

Crie `src/users/dto/create-user.dto.ts`:

```typescript
import { IsArray, IsEmail, IsNotEmpty, IsOptional, IsString, IsUUID, MinLength } from 'class-validator';

export class CreateUserDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsEmail()
  email: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(6)
  password: string;

  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  roleIds?: string[];
}
```

Crie `src/users/dto/update-user.dto.ts`:

```typescript
import { IsArray, IsBoolean, IsOptional, IsString, IsUUID } from 'class-validator';

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  roleIds?: string[];
}
```

Crie `src/users/dto/filter-user.dto.ts`:

```typescript
import { IsOptional, IsString, IsDate } from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';

export class FilterUserDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  role?: string;

  @IsOptional()
  @Transform(({ value }) => value === 'true')
  isActive?: boolean;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  createdAtFrom?: Date;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  createdAtTo?: Date;
}
```

#### Service

Crie `src/users/users.service.ts`:

```typescript
import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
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

  async create(dto: CreateUserDto): Promise<User> {
    const exists = await this.usersRepository.findOne({ where: { email: dto.email } });
    if (exists) throw new ConflictException('Email already in use');

    const hashedPassword = await bcrypt.hash(dto.password, 12);
    const user = this.usersRepository.create({
      name: dto.name,
      email: dto.email,
      password: hashedPassword,
    });

    if (dto.roleIds?.length) {
      user.roles = await this.roleRepository.findByIds(dto.roleIds);
    }

    const saved = await this.usersRepository.save(user);
    delete (saved as any).password;
    return saved;
  }

  async findAll(filter: FilterUserDto): Promise<PaginatedResult<User>> {
    const qb = this.usersRepository.createQueryBuilder('user')
      .leftJoinAndSelect('user.roles', 'role');

    if (filter.name) qb.andWhere('user.name ILIKE :name', { name: `%${filter.name}%` });
    if (filter.email) qb.andWhere('user.email ILIKE :email', { email: `%${filter.email}%` });
    if (filter.role) qb.andWhere('role.name = :roleName', { roleName: filter.role });
    if (filter.isActive !== undefined) qb.andWhere('user.isActive = :isActive', { isActive: filter.isActive });
    if (filter.createdAtFrom) qb.andWhere('user.createdAt >= :from', { from: filter.createdAtFrom });
    if (filter.createdAtTo) qb.andWhere('user.createdAt <= :to', { to: filter.createdAtTo });

    return paginate(qb, filter, 'user');
  }

  async findOne(id: string): Promise<User> {
    const user = await this.usersRepository.findOne({
      where: { id },
      relations: ['roles', 'roles.permissions'],
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async findByEmailWithPermissions(email: string): Promise<User | null> {
    return this.usersRepository
      .createQueryBuilder('user')
      .addSelect('user.password')           // Inclui password (normalmente excluido)
      .leftJoinAndSelect('user.roles', 'role')
      .leftJoinAndSelect('role.permissions', 'permission')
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

  async remove(id: string): Promise<void> {
    const user = await this.findOne(id);
    user.isActive = false;         // Soft delete — apenas desativa
    await this.usersRepository.save(user);
  }
}
```

**Ponto de destaque — `findByEmailWithPermissions`:** Usa QueryBuilder para carregar `user -> roles -> permissions` em uma unica query, incluindo o campo password. Usado no login e no JwtStrategy.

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

@ApiTags('users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @Roles('admin')
  create(@Body() dto: CreateUserDto) {
    return this.usersService.create(dto);
  }

  @Get()
  @Roles('admin')
  findAll(@Query() filter: FilterUserDto) {
    return this.usersService.findAll(filter);
  }

  @Get(':id')
  @Roles('admin')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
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
    return this.usersService.remove(id);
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
  imports: [TypeOrmModule.forFeature([User, Role])],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
```

### 4.7 Modulo de Auth (JWT)

#### DTOs

Crie `src/auth/dto/login.dto.ts`:

```typescript
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class LoginDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  password: string;
}
```

Crie `src/auth/dto/register.dto.ts`:

```typescript
import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class RegisterDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @MinLength(6)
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

interface JwtPayload {
  sub: string;
  email: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly usersService: UsersService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'nestreact-jwt-secret',
    });
  }

  async validate(payload: JwtPayload) {
    const user = await this.usersService.findByEmailWithPermissions(payload.email);
    if (!user || !user.isActive) {
      throw new UnauthorizedException();
    }

    // Flatten permissions from all roles into a single array
    const permissions = new Set<string>();
    user.roles?.forEach((role) => {
      role.permissions?.forEach((perm) => {
        permissions.add(perm.name);
      });
    });

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      roles: user.roles || [],
      permissions: Array.from(permissions),
    };
  }
}
```

**Fluxo:** Cada request com JWT valido passa por `validate()`. Ele carrega o usuario com todas as roles e permissions, e coloca tudo em `req.user`.

#### Service

Crie `src/auth/auth.service.ts`:

```typescript
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const user = await this.usersService.create({
      name: dto.name,
      email: dto.email,
      password: dto.password,
    });
    return { id: user.id, name: user.name, email: user.email, roles: user.roles || [] };
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmailWithPermissions(dto.email);
    if (!user) throw new UnauthorizedException('Invalid credentials');
    if (!user.isActive) throw new UnauthorizedException('Account is deactivated');

    const passwordValid = await bcrypt.compare(dto.password, user.password);
    if (!passwordValid) throw new UnauthorizedException('Invalid credentials');

    const payload = { sub: user.id, email: user.email };
    return { accessToken: this.jwtService.sign(payload) };
  }

  async getProfile(userId: string) {
    const user = await this.usersService.findOne(userId);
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

  @Public()
  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Public()
  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @ApiBearerAuth()
  @Get('profile')
  getProfile(@Request() req: any) {
    return this.authService.getProfile(req.user.id);
  }
}
```

As rotas `/auth/register` e `/auth/login` usam `@Public()` para pular o guard JWT.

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

@Module({
  imports: [
    UsersModule,
    PassportModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'nestreact-jwt-secret',
      signOptions: { expiresIn: (process.env.JWT_EXPIRES_IN || '1d') as any },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
})
export class AuthModule {}
```

### 4.8 Guards globais (JWT + Roles)

#### JwtAuthGuard

Crie `src/common/guards/jwt-auth.guard.ts`:

```typescript
import { ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator.js';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }

  canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;   // Rotas @Public() passam direto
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

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // Sem @Roles() nem @Permissions() = acesso liberado para autenticados
    if (!requiredRoles && !requiredPermissions) return true;

    const { user } = context.switchToHttp().getRequest();
    if (!user) return false;

    const userRoleNames: string[] = user.roles?.map((r: any) => r.name) || [];
    const userPermissionNames: string[] = user.permissions || [];

    // Logica OR: basta ter UMA das roles exigidas
    if (requiredRoles?.length) {
      if (requiredRoles.some((role) => userRoleNames.includes(role))) return true;
    }

    // Logica OR: basta ter UMA das permissions exigidas
    if (requiredPermissions?.length) {
      if (requiredPermissions.some((perm) => userPermissionNames.includes(perm))) return true;
    }

    return false;
  }
}
```

**Fluxo completo de uma request autenticada:**

```
Request -> JwtAuthGuard (verifica token JWT)
        -> JwtStrategy.validate() (carrega user + roles + permissions)
        -> RolesGuard (verifica @Roles() e/ou @Permissions())
        -> Controller -> Service -> Response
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

@Entity('categories')
export class Category {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => Product, (product) => product.category)
  products: Product[];
}
```

Os DTOs, Service, Controller e Module seguem exatamente o mesmo padrao dos modulos anteriores. Filtros: `name` (ILIKE), `isActive`, `createdAtFrom`, `createdAtTo`.

### 4.10 Modulo de Products

#### Entity

Crie `src/products/entities/product.entity.ts`:

```typescript
import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn,
} from 'typeorm';
import { Category } from '../../categories/entities/category.entity.js';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ type: 'uuid' })
  categoryId: string;

  @ManyToOne(() => Category, (category) => category.products)
  @JoinColumn({ name: 'categoryId' })
  category: Category;
}
```

A relacao `@ManyToOne` com `Category` cria a FK `categoryId` na tabela `products`. Filtros: `name`, `categoryId`, `isActive`, `priceMin`, `priceMax`, `createdAtFrom`, `createdAtTo`.

### 4.11 Modulo de Operations

#### Entity

Crie `src/operations/entities/operation.entity.ts`:

```typescript
import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, UpdateDateColumn,
} from 'typeorm';

@Entity('operations')
export class Operation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 150 })
  name: string;

  @Column({ default: true })
  status: boolean;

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

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot(databaseConfig()),
    AuthModule,
    UsersModule,
    CategoriesModule,
    ProductsModule,
    OperationsModule,
    RolesModule,
    PermissionsModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },   // Guard global 1
    { provide: APP_GUARD, useClass: RolesGuard },     // Guard global 2
  ],
})
export class AppModule {}
```

`APP_GUARD` registra os guards globalmente — eles se aplicam a TODAS as rotas. Para liberar uma rota, use `@Public()`.

### 4.13 Seed do banco de dados

Crie `src/database/seed.ts`:

```typescript
import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../users/entities/user.entity.js';
import { Category } from '../categories/entities/category.entity.js';
import { Product } from '../products/entities/product.entity.js';
import { Role } from '../roles/entities/role.entity.js';
import { Permission } from '../permissions/entities/permission.entity.js';

const dataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'nestreact',
  entities: [User, Category, Product, Role, Permission],
  synchronize: true,
  dropSchema: true,    // CUIDADO: Apaga todas as tabelas antes de recriar!
});

async function seed() {
  await dataSource.initialize();
  console.log('Database connected. Seeding...');

  const permissionRepo = dataSource.getRepository(Permission);
  const roleRepo = dataSource.getRepository(Role);
  const userRepo = dataSource.getRepository(User);
  const categoryRepo = dataSource.getRepository(Category);
  const productRepo = dataSource.getRepository(Product);

  // 1. Criar 24 permissions (6 modulos x 4 acoes)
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

  const permissions = await permissionRepo.save(
    permissionDefs.map((p) => permissionRepo.create(p)),
  );

  const getPermsByPrefix = (prefix: string) =>
    permissions.filter((p) => p.name.startsWith(prefix));

  // 2. Criar 3 roles com permissions
  const adminRole = roleRepo.create({
    name: 'admin',
    description: 'Administrador com acesso total',
    permissions: permissions,  // TODAS as permissions
  });

  const managerRole = roleRepo.create({
    name: 'manager',
    description: 'Gerente com acesso a categorias, produtos e operacoes',
    permissions: [
      ...getPermsByPrefix('categories.'),
      ...getPermsByPrefix('products.'),
      ...getPermsByPrefix('operations.'),
    ],
  });

  const userRole = roleRepo.create({
    name: 'user',
    description: 'Usuario com acesso somente leitura',
    permissions: permissions.filter((p) =>
      ['categories.view', 'products.view', 'operations.view'].includes(p.name),
    ),
  });

  const roles = await roleRepo.save([adminRole, managerRole, userRole]);

  // 3. Criar 3 usuarios (senha: 123456 para todos)
  const password = await bcrypt.hash('123456', 12);

  await userRepo.save([
    userRepo.create({ name: 'Admin User', email: 'admin@example.com', password, roles: [roles[0]] }),
    userRepo.create({ name: 'Manager User', email: 'manager@example.com', password, roles: [roles[1]] }),
    userRepo.create({ name: 'Regular User', email: 'user@example.com', password, roles: [roles[2]] }),
  ]);

  // 4. Criar categorias e produtos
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
  await dataSource.destroy();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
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

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');          // Todas as rotas ficam em: /api/...
  app.enableCors();                     // Permite chamadas do frontend
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,                  // Remove campos nao declarados no DTO
      transform: true,                 // Transforma tipos automaticamente
      transformOptions: { enableImplicitConversion: false },
    }),
  );

  // Swagger: documentacao interativa em /api/docs
  const config = new DocumentBuilder()
    .setTitle('NestReact API')
    .setDescription('ACL + Categories + Products API')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
```

Acesse a documentacao em: **http://localhost:3000/api/docs**

---

## 5. Frontend - React + Vite + MUI

### 5.1 Criando o projeto

```bash
# Na raiz do projeto (ao lado de backend/)
npm create vite@latest frontend -- --template react-ts

cd frontend

# Instalar dependencias
npm install @mui/material @emotion/react @emotion/styled \
  @mui/icons-material @mui/x-data-grid @mui/x-date-pickers \
  axios dayjs react-router-dom
```

**Dockerfile do frontend** (`frontend/Dockerfile`):

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
```

**vite.config.ts**:

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
  },
})
```

### 5.2 Configuracao do Axios

Crie `src/api/axios.ts`:

```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || `http://${window.location.hostname}:3000/api`,
});

// Interceptor de request: adiciona o token JWT em todas as chamadas
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor de response: redireciona para login se receber 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  },
);

export default api;
```

### 5.3 Types (tipagens)

Crie `src/types/common.types.ts`:

```typescript
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
```

Crie `src/types/auth.types.ts`:

```typescript
export interface UserRole {
  id: string;
  name: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  roles: UserRole[];
  permissions: string[];
  isActive?: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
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

export const authApi = {
  login: (data: LoginRequest) =>
    api.post<AuthResponse>('/auth/login', data).then((r) => r.data),

  register: (data: RegisterRequest) =>
    api.post<User>('/auth/register', data).then((r) => r.data),

  getProfile: () =>
    api.get<User>('/auth/profile').then((r) => r.data),
};
```

Crie da mesma forma para cada modulo: `categories.api.ts`, `products.api.ts`, `operations.api.ts`, `users.api.ts`, `roles.api.ts`, `permissions.api.ts`. Todos seguem o padrao:

```typescript
import api from './axios';
import type { /* tipos */ } from '../types/xxx.types';
import type { PaginatedResponse } from '../types/common.types';

export const xxxApi = {
  getAll: (params: Record<string, any>) =>
    api.get<PaginatedResponse<Xxx>>('/xxx', { params }).then((r) => r.data),

  getById: (id: string) =>
    api.get<Xxx>(`/xxx/${id}`).then((r) => r.data),

  create: (data: CreateXxxRequest) =>
    api.post<Xxx>('/xxx', data).then((r) => r.data),

  update: (id: string, data: UpdateXxxRequest) =>
    api.patch<Xxx>(`/xxx/${id}`, data).then((r) => r.data),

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

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  hasRole: (roles: string[]) => boolean;
  hasPermission: (permission: string) => boolean;
}

export const AuthContext = createContext<AuthContextType>(null!);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));
  const [isLoading, setIsLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  }, []);

  // Ao montar, verifica se ha token salvo e carrega o perfil
  useEffect(() => {
    if (token) {
      authApi.getProfile()
        .then(setUser)
        .catch(() => logout())
        .finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await authApi.login({ email, password });
      localStorage.setItem('token', res.accessToken);
      setToken(res.accessToken);
      const userProfile = await authApi.getProfile();
      setUser(userProfile);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string) => {
    await authApi.register({ name, email, password });
  };

  // Verifica se o usuario tem pelo menos uma das roles
  const hasRole = (roles: string[]) => {
    if (!user) return false;
    return user.roles?.some((r) => roles.includes(r.name)) || false;
  };

  // Verifica se o usuario tem uma permission especifica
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

### 5.6 Hooks customizados

#### `useAuth`

Crie `src/hooks/useAuth.ts`:

```typescript
import { useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';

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
  initialFilters: TFilter;
  defaultPageSize?: number;
}

export function useServerDataGrid<TFilter extends Record<string, any>>({
  fetchFn, initialFilters, defaultPageSize = 10,
}: UseServerDataGridOptions<TFilter>) {
  const [rows, setRows] = useState<any[]>([]);
  const [rowCount, setRowCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({
    page: 0, pageSize: defaultPageSize,
  });
  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  const [filters, setFilters] = useState<TFilter>(initialFilters);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const sortBy = sortModel[0]?.field || 'createdAt';
      const sortOrder = (sortModel[0]?.sort?.toUpperCase() as 'ASC' | 'DESC') || 'DESC';

      // Remove filtros vazios antes de enviar
      const cleanFilters: Record<string, any> = {};
      for (const [key, value] of Object.entries(filters)) {
        if (value !== '' && value !== undefined && value !== null) {
          cleanFilters[key] = value;
        }
      }

      const result = await fetchFn({
        page: paginationModel.page + 1,  // MUI usa base 0, backend usa base 1
        limit: paginationModel.pageSize,
        sortBy, sortOrder,
        ...cleanFilters,
      });
      setRows(result.data);
      setRowCount(result.total);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  }, [fetchFn, paginationModel, sortModel, filters]);

  useEffect(() => { fetchData(); }, [fetchData]);

  return {
    rows, rowCount, loading,
    paginationModel, setPaginationModel,
    sortModel, setSortModel,
    filters, setFilters,
    resetFilters: () => setFilters(initialFilters),
    refetch: fetchData,
  };
}
```

Este hook conecta o `DataGrid` do MUI com a API paginada do backend. Todas as paginas de listagem usam ele.

### 5.7 Guards de rota

#### PrivateRoute

Crie `src/components/Guards/PrivateRoute.tsx`:

```typescript
import { Navigate, Outlet } from 'react-router-dom';
import { CircularProgress, Box } from '@mui/material';
import { useAuth } from '../../hooks/useAuth';

export default function PrivateRoute() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
      </Box>
    );
  }

  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
}
```

#### RoleRoute

Crie `src/components/Guards/RoleRoute.tsx`:

```typescript
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

interface RoleRouteProps {
  roles: string[];
}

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

export default function MainLayout() {
  return (
    <Box sx={{ display: 'flex' }}>
      <Header />
      <Sidebar />
      <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  );
}
```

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

const DRAWER_WIDTH = 240;

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { hasRole } = useAuth();

  const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/' },
    { text: 'Categorias', icon: <CategoryIcon />, path: '/categories' },
    { text: 'Produtos', icon: <ProductIcon />, path: '/products' },
    { text: 'Operacoes', icon: <OperationIcon />, path: '/operations' },
  ];

  // Menus de admin (ACL) — so aparecem para quem tem role admin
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
      <Toolbar />
      <Divider />
      <List>
        {menuItems.map((item) => (
          <ListItemButton
            key={item.path}
            selected={location.pathname === item.path}
            onClick={() => navigate(item.path)}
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

### 5.9 Paginas de autenticacao

- **Login** (`src/pages/Login.tsx`): Formulario com email e senha. Chama `login()` do AuthContext. Redireciona para `/` ao autenticar.
- **Register** (`src/pages/Register.tsx`): Formulario com nome, email e senha. Chama `register()`. Redireciona para `/login` apos cadastro.

### 5.10 Paginas CRUD (Categories, Products, Operations)

Cada modulo tem 2 paginas:

1. **Lista** (`XxxList.tsx`): Usa `useServerDataGrid` + `DataGrid` do MUI. Inclui filtros, paginacao server-side e ordenacao server-side.
2. **Formulario** (`XxxForm.tsx`): Formulario de criacao/edicao. Detecta `id` na URL para saber se eh edicao.

Todas as listas incluem:
- Campos de filtro (TextField, Select, DatePicker)
- Botao "Limpar filtros" (`FilterAltOff`)
- Coluna de acoes por linha (editar/excluir)
- Dialogo de confirmacao para exclusao (`ConfirmDialog`)

### 5.11 Paginas ACL (Users, Roles, Permissions)

- **Users**: Lista com filtro por nome, email, role, status e data. Formulario com checkboxes para selecionar roles.
- **Roles**: Lista com chips mostrando permissions. Formulario com checkboxes agrupados por modulo (categories, products, etc.) com "selecionar todos por modulo".
- **Permissions**: Lista simples com nome e descricao. Formulario com nome (ex: `categories.create`) e descricao.

### 5.12 Rotas da aplicacao (App.tsx)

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

export default function App() {
  return (
    <Routes>
      {/* Rotas publicas */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Rotas autenticadas */}
      <Route element={<PrivateRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/categories" element={<CategoriesList />} />
          <Route path="/operations" element={<OperationsList />} />
          <Route path="/products" element={<ProductsList />} />

          {/* Admin + Manager: podem criar/editar */}
          <Route element={<RoleRoute roles={['admin', 'manager']} />}>
            <Route path="/categories/new" element={<CategoryForm />} />
            <Route path="/categories/:id/edit" element={<CategoryForm />} />
            <Route path="/products/new" element={<ProductForm />} />
            <Route path="/products/:id/edit" element={<ProductForm />} />
            <Route path="/operations/new" element={<OperationsForm />} />
            <Route path="/operations/:id/edit" element={<OperationsForm />} />
          </Route>

          {/* Somente Admin: gestao de ACL */}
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

**Estrutura de protecao das rotas:**

```
/login, /register          -> Publicas
/                          -> Qualquer usuario autenticado
/categories, /products     -> Qualquer usuario autenticado (leitura)
/categories/new, etc.      -> Admin ou Manager (escrita)
/users, /roles, /permissions -> Apenas Admin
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

## 6. Executando a Aplicacao

### Opcao 1: Docker Compose (recomendada)

```bash
# Na raiz do projeto
docker compose up --build

# Em outro terminal, execute o seed para popular o banco
docker compose exec backend npm run seed
```

Acesse:

| Servico | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:3000/api |
| Swagger | http://localhost:3000/api/docs |

### Opcao 2: Desenvolvimento local

**Terminal 1 — PostgreSQL (via Docker):**

```bash
docker compose up postgres
```

**Terminal 2 — Backend:**

```bash
cd backend
npm install
npm run seed        # Popular banco com dados iniciais
npm run start:dev   # Inicia com hot-reload
```

**Terminal 3 — Frontend:**

```bash
cd frontend
npm install
npm run dev         # Inicia com hot-reload na porta 5173
```

---

## 7. Credenciais de Teste

Apos executar o seed, use estas credenciais para login:

| Email | Senha | Role | Acesso |
|-------|-------|------|--------|
| `admin@example.com` | `123456` | admin | Acesso total (todas as 24 permissions) |
| `manager@example.com` | `123456` | manager | Categorias, Produtos e Operacoes (CRUD completo) |
| `user@example.com` | `123456` | user | Somente leitura (view) em categorias, produtos e operacoes |

---

## 8. Diagrama do Banco de Dados

```
┌──────────────┐       ┌──────────────────┐       ┌──────────────┐
│  permissions │       │ role_permissions  │       │    roles     │
├──────────────┤       ├──────────────────┤       ├──────────────┤
│ id (PK/UUID) │◄──────│ permission_id    │       │ id (PK/UUID) │
│ name         │       │ role_id          │──────►│ name         │
│ description  │       └──────────────────┘       │ description  │
│ createdAt    │                                  │ createdAt    │
│ updatedAt    │                                  │ updatedAt    │
└──────────────┘                                  └──────┬───────┘
                                                         │
                       ┌──────────────────┐              │
                       │   user_roles     │              │
                       ├──────────────────┤              │
                       │ user_id          │       ┌──────┴───────┐
                       │ role_id          │──────►│    users     │
                       └──────────────────┘       ├──────────────┤
                                                  │ id (PK/UUID) │
                                                  │ name         │
                                                  │ email        │
                                                  │ password     │
                                                  │ isActive     │
                                                  │ createdAt    │
                                                  │ updatedAt    │
                                                  └──────────────┘

┌──────────────┐       ┌──────────────┐       ┌──────────────┐
│  categories  │       │   products   │       │  operations  │
├──────────────┤       ├──────────────┤       ├──────────────┤
│ id (PK/UUID) │◄──FK──│ categoryId   │       │ id (PK/UUID) │
│ name         │       │ id (PK/UUID) │       │ name         │
│ description  │       │ name         │       │ status       │
│ isActive     │       │ description  │       │ createdAt    │
│ createdAt    │       │ price        │       │ updatedAt    │
│ updatedAt    │       │ isActive     │       └──────────────┘
└──────────────┘       │ createdAt    │
                       │ updatedAt    │
                       └──────────────┘
```

**Tabelas pivot (ManyToMany):**
- `role_permissions` — Liga roles a permissions. Uma role pode ter N permissions.
- `user_roles` — Liga users a roles. Um user pode ter N roles.

**Relacoes diretas:**
- `products.categoryId -> categories.id` — Um produto pertence a uma categoria (ManyToOne).

---

## 9. Endpoints da API

### Auth — `/api/auth`

| Metodo | Rota | Acesso | Descricao |
|--------|------|--------|-----------|
| POST | `/register` | Publico | Registrar usuario |
| POST | `/login` | Publico | Login (retorna JWT) |
| GET | `/profile` | Autenticado | Dados do usuario logado |

### Categories — `/api/categories`

| Metodo | Rota | Acesso | Descricao |
|--------|------|--------|-----------|
| GET | `/` | Autenticado | Listar com paginacao e filtros |
| GET | `/:id` | Autenticado | Detalhe |
| POST | `/` | Admin, Manager | Criar |
| PATCH | `/:id` | Admin, Manager | Atualizar |
| DELETE | `/:id` | Admin, Manager | Remover |

### Products — `/api/products`

| Metodo | Rota | Acesso | Descricao |
|--------|------|--------|-----------|
| GET | `/` | Autenticado | Listar com paginacao e filtros |
| GET | `/:id` | Autenticado | Detalhe (inclui categoria) |
| POST | `/` | Admin, Manager | Criar |
| PATCH | `/:id` | Admin, Manager | Atualizar |
| DELETE | `/:id` | Admin, Manager | Remover |

### Operations — `/api/operations`

| Metodo | Rota | Acesso | Descricao |
|--------|------|--------|-----------|
| GET | `/` | Autenticado | Listar com paginacao e filtros |
| GET | `/:id` | Autenticado | Detalhe |
| POST | `/` | Admin, Manager | Criar |
| PATCH | `/:id` | Admin, Manager | Atualizar |
| DELETE | `/:id` | Admin, Manager | Remover |

### Users — `/api/users`

| Metodo | Rota | Acesso | Descricao |
|--------|------|--------|-----------|
| GET | `/` | Admin | Listar com paginacao e filtros |
| GET | `/:id` | Admin | Detalhe (inclui roles e permissoes) |
| POST | `/` | Admin | Criar usuario |
| PATCH | `/:id` | Admin | Atualizar (nome, roles, status) |
| DELETE | `/:id` | Admin | Desativar (soft delete) |

### Roles — `/api/roles`

| Metodo | Rota | Acesso | Descricao |
|--------|------|--------|-----------|
| GET | `/` | Autenticado | Listar roles com paginacao |
| GET | `/:id` | Autenticado | Detalhe (inclui permissoes) |
| POST | `/` | Admin | Criar role |
| PATCH | `/:id` | Admin | Atualizar role e permissoes |
| DELETE | `/:id` | Admin | Remover role |

### Permissions — `/api/permissions`

| Metodo | Rota | Acesso | Descricao |
|--------|------|--------|-----------|
| GET | `/` | Autenticado | Listar permissoes |
| GET | `/:id` | Autenticado | Detalhe |
| POST | `/` | Admin | Criar permissao |
| PATCH | `/:id` | Admin | Atualizar permissao |
| DELETE | `/:id` | Admin | Remover permissao |

---

## 10. Fluxo de Autenticacao e Autorizacao

### Registro e Login

```
POST /api/auth/register  { name, email, password }
  -> Backend faz hash bcrypt(password, 12)
  -> Salva usuario no banco
  -> Retorna { id, name, email }

POST /api/auth/login  { email, password }
  -> Backend busca usuario por email (com password)
  -> Compara bcrypt(password, hash)
  -> Se valido, gera JWT com { sub: userId, email }
  -> Retorna { accessToken: "eyJ..." }
```

### Request Autenticada

```
Frontend envia: Authorization: Bearer <JWT>
  |
  v
JwtAuthGuard -> Verifica se rota eh @Public()
  |              Se sim, passa direto
  |              Se nao, valida o JWT
  v
JwtStrategy.validate() -> Decodifica o JWT
  |                        Busca user + roles + permissions
  |                        Coloca tudo em req.user
  v
RolesGuard -> Verifica @Roles() e @Permissions()
  |            Se nao tem decorator, permite
  |            Se tem, verifica se user.roles/permissions inclui
  v
Controller -> Service -> Response
```

### Modelo RBAC

```
User  <--N:N-->  Role  <--N:N-->  Permission
       user_roles        role_permissions

Exemplo:
  User "Admin" -> Role "admin" -> 24 permissions (acesso total)
  User "Manager" -> Role "manager" -> 12 permissions (categorias + produtos + operacoes)
  User "Regular" -> Role "user" -> 3 permissions (somente view)
```

### Permissoes por Role

| Role | users | categories | products | operations | roles | permissions |
|------|-------|------------|----------|------------|-------|-------------|
| admin | CRUD | CRUD | CRUD | CRUD | CRUD | CRUD |
| manager | - | CRUD | CRUD | CRUD | - | - |
| user | - | view | view | view | - | - |
