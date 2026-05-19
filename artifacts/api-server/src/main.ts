import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';
import compression from 'compression';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './filters/http-exception.filter';
import { ResponseInterceptor } from './interceptors/response.interceptor';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';

async function bootstrap() {
  const logger = new Logger('Bootstrap');

  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
    rawBody: true,
  });

  app.useLogger(app.get(WINSTON_MODULE_NEST_PROVIDER));

  const configService = app.get(ConfigService);
  const port = configService.get<number>('port', 8080);
  const apiPrefix = configService.get<string>('apiPrefix', 'api');
  const nodeEnv = configService.get<string>('nodeEnv', 'development');
  const corsOrigin = configService.get<string>('corsOrigin', '*');

  app.setGlobalPrefix(apiPrefix);

  app.use(
    helmet({
      contentSecurityPolicy: nodeEnv === 'production',
      crossOriginEmbedderPolicy: false,
    }),
  );
  app.use(compression());

  app.enableCors({
    origin: corsOrigin === '*' ? true : corsOrigin.split(','),
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: false,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new ResponseInterceptor());

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Aethon Ride API')
    .setDescription(
      `Production-grade mobility platform API.

## Authentication
Use \`POST /auth/otp/send\` then \`POST /auth/otp/verify\` to obtain JWT tokens.
Include header: \`Authorization: Bearer <accessToken>\`

## WebSocket
Connect to \`/api/socket.io\` namespace \`/socket\` with auth token:
\`{ auth: { token: '<jwt>' } }\`

### Socket events
| Event | Direction | Description |
|-------|-----------|-------------|
| driver:heartbeat | Client→Server | Driver location heartbeat (15s) |
| driver:location | Client→Server | Live GPS during ride |
| ride:join | Client→Server | Join ride room |
| ride:request | Server→Driver | New ride offer |
| ride:accepted | Server→Rider | Driver accepted |
| ride:update | Server→Both | Status change |
| ride:cancelled | Server→Both | Ride cancelled |
| ride:completed | Server→Both | Ride completed |

## Webhooks
- \`POST /payments/webhook/razorpay\` — Razorpay payment events (requires x-razorpay-signature)`,
    )
    .setVersion('2.0')
    .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }, 'JWT')
    .addTag('Auth')
    .addTag('Maps')
    .addTag('Rides')
    .addTag('Drivers')
    .addTag('Payments')
    .addTag('Upload')
    .addTag('Admin')
    .addTag('Health')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup(`${apiPrefix}/docs`, app, document, {
    swaggerOptions: { persistAuthorization: true },
  });

  if (nodeEnv !== 'production') {
    logger.log(`Swagger docs at http://localhost:${port}/${apiPrefix}/docs`);
  }

  await app.listen(port, '0.0.0.0');
  logger.log(`Aethon Ride API running on port ${port} [${nodeEnv}]`);
}

bootstrap();
