/**
 * DTO de atualizacao — PartialType torna todos os campos do CreatePermissionDto opcionais.
 * Permite PATCH com apenas os campos que o cliente deseja alterar.
 */
import { PartialType } from '@nestjs/swagger';
import { CreatePermissionDto } from './create-permission.dto.js';

export class UpdatePermissionDto extends PartialType(CreatePermissionDto) {}