import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { networkInterfaces } from 'os';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT') || 3003;

  // 设置全局路由前缀
  app.setGlobalPrefix('api');

  const config = new DocumentBuilder()
    .setTitle('HowToCook API')
    .setDescription('The HowToCook API description')
    .setVersion('1.0')
    .addTag('App')
    .addTag('Recipes')
    .addTag('Chat')
    .build();
  const document = SwaggerModule.createDocument(app, config, {
    extraModels: [],
  });
  SwaggerModule.setup('api', app, document);

  await app.listen(port);
  const url = await app.getUrl();
  // 替换 [::1] 为 127.0.0.1 以便点击
  const localUrl = url.replace('[::1]', '127.0.0.1');

  console.log(`Application is running on: ${localUrl}`);
  console.log(`Swagger UI: ${localUrl}/api`);
  console.log(`Swagger JSON: ${localUrl}/api-json`);

  // 获取并打印局域网 IP
  const nets = networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      // 跳过内部 IP (即 127.0.0.1) 和非 IPv4 地址
      if (net.family === 'IPv4' && !net.internal) {
        console.log(`LAN Access: http://${net.address}:${port}`);
      }
    }
  }
}
void bootstrap();
