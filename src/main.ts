import * as net from 'net';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CorsOptions } from '@nestjs/common/interfaces/external/cors-options.interface';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './libs/filters';
import { TransformInterceptor } from './libs/interceptors';
import { ValidationPipe } from './libs/pipes';

if (typeof net.setDefaultAutoSelectFamilyAttemptTimeout === 'function') {
  net.setDefaultAutoSelectFamilyAttemptTimeout(2000);
}

function buildCorsOptions(configService: ConfigService): CorsOptions {
  const rawOrigins = configService.get<string>('CORS_ORIGINS') || '';
  const allowedOrigins = rawOrigins
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean);
  const allowLocalhost = configService.get<string>('CORS_ALLOW_LOCALHOST') === 'true';

  return {
    origin: (origin, callback) => {
      if (!origin) {
        return callback(null, true);
      }

      try {
        const { hostname } = new URL(origin);

        if (allowedOrigins.includes(origin)) {
          return callback(null, true);
        }

        if (allowLocalhost && hostname === 'localhost') {
          return callback(null, true);
        }
      } catch {
        // Invalid origin URL
      }

      return callback(new Error('Not allowed by CORS'));
    },
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  };
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  const logger = new Logger('NestApplication');

  process.env.TZ = configService.get<string>('TZ') || 'UTC';

  app.enableCors(buildCorsOptions(configService));
  app.useGlobalPipes(new ValidationPipe());
  app.useGlobalInterceptors(new TransformInterceptor());
  app.useGlobalFilters(new HttpExceptionFilter(configService));
  app.setGlobalPrefix('/api/v1');

  const port = configService.get<number>('PORT') || 3000;

  await app.listen(port);
  logger.log(`Application is running on: ${await app.getUrl()}`);
  logger.log(`NODE_ENV: ${configService.get<string>('NODE_ENV')}`);
  logger.log(`Timezone: ${Intl.DateTimeFormat().resolvedOptions().timeZone}`);
}

bootstrap();
