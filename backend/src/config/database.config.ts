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