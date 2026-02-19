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
