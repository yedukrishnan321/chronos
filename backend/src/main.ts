import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import cookieParser from 'cookie-parser';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: 'http://localhost:5173',
    credentials: true,
  });
  app.use(cookieParser());

  // swagger config: 

  const config = new DocumentBuilder()
    .setTitle('Chronos API')
    .setDescription('Jira-connected timesheet and project overview application')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Paste your JWT token here (without Bearer prefix)',
      },
      'JWT',
    )
    .build();

  const document = SwaggerModule.createDocument(app as any, config);
  SwaggerModule.setup('api/docs', app as any, document);
  

  const configService = app.get(ConfigService);
  const port  = configService.get<number>('port')||3000
  await app.listen(port);
  console.log("running on port",port)
}
bootstrap();
