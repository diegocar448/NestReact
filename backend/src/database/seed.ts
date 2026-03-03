/**
 * =============================================================================
 * SCRIPT DE SEED (seed.ts) — Popula o banco com dados iniciais
 * =============================================================================
 *
 * Este e um script STANDALONE (independente do NestJS). Ele cria sua propria
 * conexao com o banco via DataSource e insere dados de exemplo.
 *
 * EXECUCAO: npm run seed (usa npx tsx)
 *
 * ORDEM DE INSERCAO (importa por causa das FKs):
 *   1. Permissions (24) — nao dependem de nada
 *   2. Roles (3) — dependem de Permissions (ManyToMany)
 *   3. Users (3) — dependem de Roles (ManyToMany)
 *   4. Categories (6) — nao dependem de nada
 *   5. Products (6) — dependem de Categories (ManyToOne via categoryId)
 *
 * ATENCAO: dropSchema: true APAGA todas as tabelas antes de recriar!
 * Nunca use em producao. Este script e apenas para desenvolvimento/testes.
 * =============================================================================
 */

// reflect-metadata e necessario fora do NestJS para que os decorators do TypeORM funcionem
import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from '../users/entities/user.entity.js';
import { Category } from '../categories/entities/category.entity.js';
import { Product } from '../products/entities/product.entity.js';
import { Role } from '../roles/entities/role.entity.js';
import { Permission } from '../permissions/entities/permission.entity.js';

// Conexao standalone com o banco (fora do NestJS, sem DI)
const dataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'nestreact',
  entities: [User, Category, Product, Role, Permission], // Registra entidades manualmente
  synchronize: true,     // Cria tabelas automaticamente com base nas entidades
  dropSchema: true,      // CUIDADO: Apaga TODAS as tabelas antes de recriar!
});

async function seed() {
  await dataSource.initialize();
  console.log('Database connected. Seeding...');

  // Obtem repositorios para cada entidade (equivale ao @InjectRepository no NestJS)
  const permissionRepo = dataSource.getRepository(Permission);
  const roleRepo = dataSource.getRepository(Role);
  const userRepo = dataSource.getRepository(User);
  const categoryRepo = dataSource.getRepository(Category);
  const productRepo = dataSource.getRepository(Product);

  // =================== 1. PERMISSIONS (24 = 6 modulos x 4 acoes) ===================
  // Convencao: "modulo.acao" (ex: users.view, users.create, users.edit, users.delete)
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

  // .create() cria instancias em memoria, .save() persiste no banco
  const permissions = await permissionRepo.save(
    permissionDefs.map((p) => permissionRepo.create(p)),
  );

  // Helper: filtra permissoes por prefixo (ex: "categories." retorna as 4 de categories)
  const getPermsByPrefix = (prefix: string) =>
    permissions.filter((p) => p.name.startsWith(prefix));

  // =================== 2. ROLES (3) com permissoes associadas ===================
  // Ao atribuir o array `permissions` na entidade, o TypeORM popula a tabela pivot automaticamente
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

  // =================== 3. USERS (3) com roles associadas ===================
  // bcrypt.hash('123456', 12) — 12 salt rounds gera hash seguro da senha
  // Todos os usuarios de teste usam a mesma senha: 123456
  const password = await bcrypt.hash('123456', 12);

  await userRepo.save([
    userRepo.create({ name: 'Admin User', email: 'admin@example.com', password, roles: [roles[0]] }),
    userRepo.create({ name: 'Manager User', email: 'manager@example.com', password, roles: [roles[1]] }),
    userRepo.create({ name: 'Regular User', email: 'user@example.com', password, roles: [roles[2]] }),
  ]);

  // =================== 4. CATEGORIES (6) e PRODUCTS (6) ===================
  // Products usam categoryId (FK) para ManyToOne com Category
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
  // Fecha a conexao com o banco (importante em scripts standalone)
  await dataSource.destroy();
}

// Executa o seed e trata erros. process.exit(1) sinaliza falha para CI/CD
seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
