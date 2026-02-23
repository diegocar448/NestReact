/** Modulo de Operacoes */
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Operation } from './entities/operation.entity.js';
import { OperationsService } from './operations.service';
import { OperationsController } from './operations.controller';

@Module({
  imports:[TypeOrmModule.forFeature([Operation])],
  controllers: [OperationsController],
  providers: [OperationsService],
  exports: [OperationsService],
})
export class OperationsModule {}
