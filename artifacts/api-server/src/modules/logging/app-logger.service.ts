import { Inject, Injectable, LoggerService } from '@nestjs/common';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';

@Injectable()
export class AppLoggerService implements LoggerService {
  constructor(@Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger) {}

  log(message: string, context?: string, meta?: object) {
    this.logger.info(message, { context, ...meta });
  }

  error(message: string, trace?: string, context?: string, meta?: object) {
    this.logger.error(message, { context, trace, ...meta });
  }

  warn(message: string, context?: string, meta?: object) {
    this.logger.warn(message, { context, ...meta });
  }

  debug(message: string, context?: string, meta?: object) {
    this.logger.debug(message, { context, ...meta });
  }

  rideEvent(rideId: string, event: string, meta?: object) {
    this.logger.info(`Ride ${rideId}: ${event}`, { context: 'RideLifecycle', ...meta });
  }

  paymentFailure(rideId: string, error: string, meta?: object) {
    this.logger.error(`Payment failed for ride ${rideId}: ${error}`, {
      context: 'Payment',
      ...meta,
    });
  }

  socketFailure(socketId: string, error: string) {
    this.logger.warn(`Socket ${socketId} error: ${error}`, { context: 'Socket' });
  }

  driverDisconnect(driverId: string) {
    this.logger.warn(`Driver disconnected: ${driverId}`, { context: 'Driver' });
  }
}
