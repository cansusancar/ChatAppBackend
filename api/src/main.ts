import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import config from 'config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { TransformationInterceptor } from './responseInterceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const corsConfig = config.get('cors');
  app.enableCors(corsConfig);

  const prefix = config.get<string>('appPrefix');
  app.setGlobalPrefix(prefix);

  app.useGlobalInterceptors(new TransformationInterceptor());

  const swaggerConfig = new DocumentBuilder()
    .setTitle('ChatApp API')
    .setDescription('Real-time chat application API')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter JWT token',
        in: 'header',
      },
      'JWT-auth',
    )
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup(`${prefix}/docs`, app, document);

  const port = config.get<number>('port');
  await app.listen(port);
}

bootstrap();
