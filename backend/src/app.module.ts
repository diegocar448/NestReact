/**
 * =============================================================================
 * MODULO RAIZ DA APLICACAO (app.module.ts)
 * =============================================================================
 *
 * Este e o modulo principal que importa e organiza TODOS os outros modulos.
 * O NestJS usa uma arquitetura modular: cada funcionalidade e encapsulada
 * em seu proprio modulo, e o AppModule funciona como o "orquestrador" central.
 *
 * RESPONSABILIDADES:
 *   1. Carregar variaveis de ambiente (.env) via ConfigModule
 *   2. Configurar a conexao com o banco de dados (TypeORM + PostgreSQL)
 *   3. Registrar todos os modulos de funcionalidade (Auth, Users, Categories, etc.)
 *   4. Definir guards GLOBAIS que se aplicam a TODAS as rotas
 * =============================================================================
 */

import { Module } from '@nestjs/common';

// ConfigModule — Carrega variaveis de ambiente do arquivo .env para process.env
import { ConfigModule } from '@nestjs/config';

// TypeOrmModule — Integra o TypeORM (ORM para banco de dados relacional) com NestJS
import { TypeOrmModule } from '@nestjs/typeorm';

// APP_GUARD — Token especial do NestJS para registrar guards que se aplicam GLOBALMENTE
import { APP_GUARD } from '@nestjs/core';

// Configuracao do banco de dados (host, porta, credenciais, etc.)
import { databaseConfig } from './config/database.config.js';

// Modulos de funcionalidade da aplicacao
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { CategoriesModule } from './categories/categories.module.js';
import { ProductsModule } from './products/products.module.js';
import { OperationsModule } from './operations/operations.module.js';
import { RolesModule } from './roles/roles.module.js';
import { PermissionsModule } from './permissions/permissions.module.js';

// Guards globais de seguranca
import { JwtAuthGuard } from './common/guards/jwt-auth.guard.js';
import { RolesGuard } from './common/guards/roles.guard.js';

@Module({
    imports: [
        // ConfigModule.forRoot() carrega o .env e disponibiliza as variaveis globalmente.
        // isGlobal: true evita precisar importar o ConfigModule em cada modulo individual.
        ConfigModule.forRoot({ isGlobal: true }),

        // TypeOrmModule.forRoot() configura a conexao UNICA com o banco de dados PostgreSQL.
        // Todas as entidades registradas nos modulos filhos usam esta mesma conexao.
        TypeOrmModule.forRoot(databaseConfig()),

        // Modulos de funcionalidade — cada um encapsula seu controller, service e entidade
        AuthModule,          // Autenticacao (login, registro, JWT)
        UsersModule,         // Gestao de usuarios (CRUD)
        CategoriesModule,    // Gestao de categorias
        ProductsModule,      // Gestao de produtos
        OperationsModule,    // Gestao de operacoes
        RolesModule,         // Gestao de papeis (roles)
        PermissionsModule,   // Gestao de permissoes
    ],

    providers: [
        // GUARDS GLOBAIS — Aplicados automaticamente a TODAS as rotas da aplicacao.
        // A ORDEM importa: JwtAuthGuard executa PRIMEIRO (verifica se o token JWT e valido),
        // depois RolesGuard executa (verifica se o usuario tem as roles/permissoes necessarias).
        { provide: APP_GUARD, useClass: JwtAuthGuard },  // Guard 1: Autenticacao JWT
        { provide: APP_GUARD, useClass: RolesGuard },    // Guard 2: Autorizacao por Roles/Permissions
    ],
})
export class AppModule {}
