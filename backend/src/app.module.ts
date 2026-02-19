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
        { provide: APP_GUARD, useClass: JwtAuthGuard }, // Guard global 1
        { provide: APP_GUARD, useClass: RolesGuard }, // Guard global 2
    ],
})
export class AppModule {}
