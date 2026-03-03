/**
 * =============================================================================
 * PONTO DE ENTRADA DA APLICACAO (main.ts)
 * =============================================================================
 *
 * Este e o primeiro arquivo executado quando a aplicacao NestJS inicia.
 * Responsavel por:
 *   1. Criar a instancia da aplicacao NestJS a partir do AppModule
 *   2. Configurar middlewares globais (CORS, validacao, prefixo de rota)
 *   3. Configurar a documentacao Swagger (OpenAPI)
 *   4. Iniciar o servidor HTTP na porta configurada
 * =============================================================================
 */

// NestFactory — Fabrica que cria a instancia da aplicacao NestJS
import { NestFactory } from '@nestjs/core';

// ValidationPipe — Pipe global que valida dados de entrada usando class-validator nos DTOs
import { ValidationPipe } from '@nestjs/common';

// DocumentBuilder e SwaggerModule — Geram documentacao interativa da API (OpenAPI/Swagger)
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

// AppModule — Modulo raiz que importa todos os outros modulos da aplicacao
import { AppModule } from './app.module.js';

/**
 * Funcao bootstrap — Inicializa e configura toda a aplicacao.
 * Async porque criar a app e escutar a porta sao operacoes assincronas.
 */
async function bootstrap() {
  // Cria a instancia da aplicacao resolvendo todas as dependencias do AppModule
  const app = await NestFactory.create(AppModule);

  // Prefixo global "/api" para todas as rotas (ex: /users -> /api/users)
  app.setGlobalPrefix('api');

  // Habilita CORS para permitir requisicoes do frontend (ex: localhost:5173)
  app.enableCors();

  // Configura validacao global para TODAS as requisicoes
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,                  // Remove campos nao declarados no DTO (seguranca)
      transform: true,                 // Converte tipos automaticamente (ex: string "1" -> number 1)
      transformOptions: { enableImplicitConversion: false }, // Desabilita conversao implicita
    }),
  );

  // =================== CONFIGURACAO DO SWAGGER (OpenAPI) ===================
  // Interface web interativa para documentar e testar a API. Acesse em: http://localhost:3000/docs
  const config = new DocumentBuilder()
    .setTitle('NestReact API')
    .setDescription('ACL + Categories + Products API')
    .setVersion('1.0')
    .addBearerAuth()                   // Adiciona campo de autenticacao JWT no Swagger
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);  // Rota do Swagger: /docs

  // Inicia o servidor na porta da variavel de ambiente PORT ou 3000 (fallback)
  // '0.0.0.0' e obrigatorio para funcionar dentro de containers Docker
  await app.listen(process.env.PORT ?? 3000, '0.0.0.0');
}
bootstrap();