/** DTO de atualizacao de operacao — todos os campos opcionais via PartialType */
import { PartialType } from '@nestjs/swagger';
import { CreateOperationDto } from './create-operation.dto';

export class UpdateOperationDto extends PartialType(CreateOperationDto) {}
