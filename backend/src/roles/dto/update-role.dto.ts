/** DTO de atualizacao de role — todos os campos opcionais via PartialType */
import { PartialType } from '@nestjs/swagger';
import { CreateRoleDto } from './create-role.dto.js';

export class UpdateRoleDto extends PartialType(CreateRoleDto) {}