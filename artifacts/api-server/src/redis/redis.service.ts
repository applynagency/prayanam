import { Injectable, Logger, Inject } from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class RedisService {
  private readonly logger = new Logger(RedisService.name);
  private client: Redis | null = null;
  private connected = false;

  constructor(@Inject('REDIS_OPTIONS') private options: any) {
    try {
      this.client = new Redis(options);
      this.client.on('connect', () => {
        this.connected = true;
        this.logger.log('✅ Redis connected');
      });
      this.client.on('error', (err) => {
        this.connected = false;
        this.logger.warn(`⚠️ Redis not available: ${err.message}. Using in-memory fallback.`);
      });
    } catch {
      this.logger.warn('Redis initialization skipped — running without Redis.');
    }
  }

  // In-memory fallback for OTP, cache when Redis is unavailable
  private memoryStore = new Map<string, { value: string; expiresAt: number }>();

  private isConnected(): boolean {
    return this.connected && this.client !== null;
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    if (this.isConnected()) {
      if (ttlSeconds) {
        await this.client.setex(key, ttlSeconds, value);
      } else {
        await this.client.set(key, value);
      }
    } else {
      this.memoryStore.set(key, {
        value,
        expiresAt: ttlSeconds ? Date.now() + ttlSeconds * 1000 : Infinity,
      });
    }
  }

  async get(key: string): Promise<string | null> {
    if (this.isConnected()) {
      return this.client.get(key);
    }
    const entry = this.memoryStore.get(key);
    if (!entry) return null;
    if (entry.expiresAt < Date.now()) {
      this.memoryStore.delete(key);
      return null;
    }
    return entry.value;
  }

  async del(key: string): Promise<void> {
    if (this.isConnected()) {
      await this.client.del(key);
    } else {
      this.memoryStore.delete(key);
    }
  }

  async exists(key: string): Promise<boolean> {
    if (this.isConnected()) {
      return (await this.client.exists(key)) === 1;
    }
    return this.memoryStore.has(key);
  }

  /** Geo: add driver location */
  async geoAdd(key: string, lng: number, lat: number, member: string): Promise<void> {
    if (this.isConnected()) {
      await this.client.geoadd(key, lng, lat, member);
    }
  }

  /** Geo: find nearby members within radiusKm */
  async geoRadius(key: string, lng: number, lat: number, radiusKm: number): Promise<string[]> {
    if (this.isConnected()) {
      const results = await (this.client as any).georadius(
        key, lng, lat, radiusKm, 'km', 'ASC', 'COUNT', 20,
      );
      return results as string[];
    }
    return [];
  }

  /** Hash operations */
  async hset(key: string, field: string, value: string): Promise<void> {
    if (this.isConnected()) await this.client.hset(key, field, value);
  }

  async hget(key: string, field: string): Promise<string | null> {
    if (this.isConnected()) return this.client.hget(key, field);
    return null;
  }

  async hgetall(key: string): Promise<Record<string, string>> {
    if (this.isConnected()) return this.client.hgetall(key);
    return {};
  }

  async hdel(key: string, field: string): Promise<void> {
    if (this.isConnected()) await this.client.hdel(key, field);
  }

  async publish(channel: string, message: string): Promise<void> {
    if (this.isConnected()) await this.client.publish(channel, message);
  }
}
