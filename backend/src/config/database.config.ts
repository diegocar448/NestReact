/**
 * =============================================================================
 * CONFIGURACAO DO BANCO DE DADOS (database.config.ts)
 * =============================================================================
 *
 * Define as opcoes de conexao do TypeORM com o PostgreSQL.
 * Os valores vem de variaveis de ambiente (.env) com fallback para desenvolvimento.
 *
 * POR QUE UMA FUNCAO (arrow function)?
 *   Porque as variaveis de ambiente (process.env) so estao disponiveis apos o
 *   ConfigModule carregar o .env. Usando uma funcao, o objeto de configuracao
 *   e criado no momento da chamada (lazy), garantindo que os valores existam.
 * =============================================================================
 */

// TypeOrmModuleOptions — Interface que define todas as opcoes aceitas pelo TypeORM no NestJS
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

export const databaseConfig = (): TypeOrmModuleOptions => ({
  type: 'postgres',                                   // Dialeto SQL: PostgreSQL
  host: process.env.DB_HOST || 'localhost',            // Endereco do servidor do banco
  port: parseInt(process.env.DB_PORT || '5432', 10),   // Porta do PostgreSQL (padrao: 5432)
  username: process.env.DB_USER || 'postgres',         // Usuario do banco de dados
  password: process.env.DB_PASSWORD || 'postgres',     // Senha do banco de dados
  database: process.env.DB_NAME || 'nestreact',        // Nome do banco de dados

  // autoLoadEntities: true — O TypeORM detecta e registra automaticamente todas
  // as entidades declaradas nos modulos via TypeOrmModule.forFeature([Entity]).
  // Sem isso, seria necessario listar cada entidade manualmente aqui.
  autoLoadEntities: true,

  // synchronize: true — O TypeORM cria e atualiza as tabelas do banco automaticamente
  // com base nas entidades. ATENCAO: Em producao, use migrations em vez de synchronize,
  // pois synchronize pode causar perda de dados ao alterar colunas existentes.
  synchronize: true,
});