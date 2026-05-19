import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class RadiusExpansionStrategy {
  constructor(private readonly config: ConfigService) {}

  getRadiusForAttempt(attempt: number): number {
    const initial = this.config.get<number>('matching.initialRadiusKm', 2);
    const max = this.config.get<number>('matching.maxRadiusKm', 15);
    const radius = initial + attempt * 2;
    return Math.min(radius, max);
  }

  getBroadcastTimeoutMs(): number {
    return this.config.get<number>('matching.broadcastTimeoutMs', 15000);
  }

  getMaxRetries(): number {
    return this.config.get<number>('matching.maxRetries', 5);
  }
}
