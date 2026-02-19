import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');          // Todas as rotas ficam em: /api/...
  app.enableCors();                     // Permite chamadas do frontend
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,                  // Remove campos nao declarados no DTO
      transform: true,                 // Transforma tipos automaticamente
      transformOptions: { enableImplicitConversion: false },
    }),
  );

  // Swagger: documentacao interativa em /api/docs
  const config = new DocumentBuilder()
    .setTitle('NestReact API')
    .setDescription('ACL + Categories + Products API')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();