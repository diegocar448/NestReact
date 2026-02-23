/**
 * =============================================================================
 * CONTROLLER DE USUARIOS (users.controller.ts)
 * =============================================================================
 *
 * Rotas HTTP para gestao administrativa de usuarios (CRUD).
 * TODAS as rotas exigem role 'admin' — somente administradores podem gerenciar usuarios.
 * ParseUUIDPipe valida que o :id e um UUID valido (retorna 400 se nao for).
 * =============================================================================
 */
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

  /** POST /users — Cria usuario (admin pode atribuir roles) */
  @Post()
  @Roles('admin')
  create(@Body() dto: CreateUserDto) {
    return this.usersService.create(dto);
  }

  /** GET /users — Lista com filtros e paginacao */
  @Get()
  @Roles('admin')
  findAll(@Query() filter: FilterUserDto) {
    return this.usersService.findAll(filter);
  }

  /** GET /users/:id — Busca por ID com roles e permissoes */
  @Get(':id')
  @Roles('admin')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.findOne(id);
  }

  /** PATCH /users/:id — Atualizacao parcial (nome, status, roles) */
  @Patch(':id')
  @Roles('admin')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateUserDto) {
    return this.usersService.update(id, dto);
  }

  /** DELETE /users/:id — Soft delete (desativa o usuario) */
  @Delete(':id')
  @Roles('admin')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.remove(id);
  }
}