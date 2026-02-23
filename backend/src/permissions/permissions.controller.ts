/**
 * Controller de Permissoes — GET e acessivel por qualquer autenticado,
 * mas POST/PATCH/DELETE exigem role 'admin'.
 */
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

  /** GET /permissions — Listagem acessivel por qualquer autenticado */
  @Get()
  findAll(@Query() query: FilterPermissionDto) {
    return this.permissionsService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.permissionsService.findOne(id);
  }

  /** POST /permissions — Somente admin pode criar permissoes */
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