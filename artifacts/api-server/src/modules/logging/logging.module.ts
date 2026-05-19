import { Global, Module } from '@nestjs/common';
import { WinstonModule } from 'nest-winston';
import * as winston from 'winston';
import { AppLoggerService } from './app-logger.service';
import { RequestLoggerMiddleware } from './request-logger.middleware';

@Global()
@Module({
  imports: [
    WinstonModule.forRoot({
      transports: [
        new winston.transports.Console({
          format: winston.format.combine(
            winston.format.timestamp(),
            winston.format.colorize(),
            winston.format.printf(({ timestamp, level, message, context, ...meta }) => {
              const ctx = context ? `[${context}]` : '';
              const extra = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
              return `${timestamp} ${level} ${ctx} ${message}${extra}`;
            }),
          ),
        }),
      ],
    }),
  ],
  providers: [AppLoggerService, RequestLoggerMiddleware],
  exports: [AppLoggerService, RequestLoggerMiddleware, WinstonModule],
})
export class LoggingModule {}
