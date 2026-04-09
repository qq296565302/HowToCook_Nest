import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe, Logger } from '@nestjs/common';
import { networkInterfaces } from 'os';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  const logger = new Logger('Bootstrap');
  const port = configService.get<number>('PORT') || 3003;

  app.setGlobalPrefix('api');

  app.useGlobalFilters(new AllExceptionsFilter());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  app.enableCors({
    origin: configService.get<string>('CORS_ORIGIN', '*'),
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  const config = new DocumentBuilder()
    .setTitle('HowToCook API')
    .setDescription('The HowToCook API description')
    .setVersion('2.0')
    .addTag('App')
    .addTag('Recipes')
    .addTag('Chat')
    .addTag('Status')
    .build();
  
  const document = SwaggerModule.createDocument(app, config, {
    extraModels: [],
  });
  SwaggerModule.setup('api', app, document);

  await app.listen(port);
  const url = await app.getUrl();
  const localUrl = url.replace('[::1]', '127.0.0.1');

  logger.log(`Application is running on: ${localUrl}`);
  logger.log(`Swagger UI: ${localUrl}/api`);
  logger.log(`Swagger JSON: ${localUrl}/api-json`);
  logger.log(`Environment: ${process.env.NODE_ENV || 'development'}`);

  const nets = networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        logger.log(`LAN Access: http://${net.address}:${port}`);
      }
    }
  }
}
void bootstrap();
