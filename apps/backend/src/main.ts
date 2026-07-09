import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { AppModule } from './app.module';
import { GlobalExceptionFilter } from './filters/global-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );
  
  app.useGlobalFilters(new GlobalExceptionFilter());
  
  // Enable trust proxy so IP addresses are correctly extracted behind reverse proxies
  app.getHttpAdapter().getInstance().set('trust proxy', 1);

  console.log(
    'RAW ENV REFRESH SECRET:',
    process.env.JWT_REFRESH_SECRET,
  );

  console.log(
    'RAW ENV REFRESH EXPIRES:',
    process.env.JWT_REFRESH_EXPIRES_IN,
  );

  await app.listen(process.env.PORT ?? 3001);
}
bootstrap();