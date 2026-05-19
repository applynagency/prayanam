import { Injectable, Logger, Inject, OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';

interface MemoryEntry {
  value: string;
  expiresAt: number;
}

@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private client: Redis | null = null;
  private connected = false;
  private memoryStore = new Map<string, MemoryEntry>();
  private memoryGeo = new Map<string, Map<string, { lng: number; lat: number }>>();

  constructor(@Inject('REDIS_OPTIONS') private options: Record<string, unknown>) {
    try {
      this.client = new Redis(options as Redis.RedisOptions);
      this.client.on('connect', () => {
        this.connected = true;
        this.logger.log('Redis connected');
      });
      this.client.on('error', (err) => {
        this.connected = false;
        this.logger.warn(`Redis unavailable: ${err.message}. Using in-memory fallback.`);
      });
    } catch {
      this.logger.warn('Redis initialization skipped — in-memory fallback active.');
    }
  }

  onModuleDestroy() {
    this.client?.disconnect();
  }

  private isConnected(): boolean {
    return this.connected && this.client !== null;
  }

  get raw(): Redis | null {
    return this.isConnected() ? this.client : null;
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    if (this.isConnected()) {
      if (ttlSeconds) await this.client!.setex(key, ttlSeconds, value);
      else await this.client!.set(key, value);
      return;
    }
    this.memoryStore.set(key, {
      value,
      expiresAt: ttlSeconds ? Date.now() + ttlSeconds * 1000 : Infinity,
    });
  }

  async get(key: string): Promise<string | null> {
    if (this.isConnected()) return this.client!.get(key);
    const entry = this.memoryStore.get(key);
    if (!entry) return null;
    if (entry.expiresAt < Date.now()) {
      this.memoryStore.delete(key);
      return null;
    }
    return entry.value;
  }

  async del(...keys: string[]): Promise<void> {
    if (this.isConnected()) {
      if (keys.length) await this.client!.del(...keys);
      return;
    }
    keys.forEach((k) => this.memoryStore.delete(k));
  }

  async exists(key: string): Promise<boolean> {
    if (this.isConnected()) return (await this.client!.exists(key)) === 1;
    const entry = this.memoryStore.get(key);
    if (!entry) return false;
    if (entry.expiresAt < Date.now()) {
      this.memoryStore.delete(key);
      return false;
    }
    return true;
  }

  async incr(key: string): Promise<number> {
    if (this.isConnected()) return this.client!.incr(key);
    const current = await this.get(key);
    const next = (parseInt(current || '0', 10) || 0) + 1;
    await this.set(key, String(next));
    return next;
  }

  async expire(key: string, ttlSeconds: number): Promise<void> {
    if (this.isConnected()) {
      await this.client!.expire(key, ttlSeconds);
      return;
    }
    const entry = this.memoryStore.get(key);
    if (entry) entry.expiresAt = Date.now() + ttlSeconds * 1000;
  }

  async ttl(key: string): Promise<number> {
    if (this.isConnected()) return this.client!.ttl(key);
    const entry = this.memoryStore.get(key);
    if (!entry || entry.expiresAt === Infinity) return -1;
    return Math.max(0, Math.floor((entry.expiresAt - Date.now()) / 1000));
  }

  async setnx(key: string, value: string, ttlSeconds?: number): Promise<boolean> {
    if (await this.exists(key)) return false;
    await this.set(key, value, ttlSeconds);
    return true;
  }

  async geoAdd(key: string, lng: number, lat: number, member: string): Promise<void> {
    if (this.isConnected()) {
      await this.client!.geoadd(key, lng, lat, member);
      return;
    }
    if (!this.memoryGeo.has(key)) this.memoryGeo.set(key, new Map());
    this.memoryGeo.get(key)!.set(member, { lng, lat });
  }

  async geoRemove(key: string, member: string): Promise<void> {
    if (this.isConnected()) {
      await this.client!.zrem(key, member);
      return;
    }
    this.memoryGeo.get(key)?.delete(member);
  }

  async geoRadius(
    key: string,
    lng: number,
    lat: number,
    radiusKm: number,
    count = 20,
  ): Promise<string[]> {
    if (this.isConnected()) {
      const results = await this.client!.georadius(
        key,
        lng,
        lat,
        radiusKm,
        'km',
        'ASC',
        'COUNT',
        count,
      );
      return results as string[];
    }
    const members = this.memoryGeo.get(key);
    if (!members) return [];
    const scored: { id: string; dist: number }[] = [];
    for (const [id, pos] of members) {
      const dist = haversineKm(lat, lng, pos.lat, pos.lng);
      if (dist <= radiusKm) scored.push({ id, dist });
    }
    return scored.sort((a, b) => a.dist - b.dist).slice(0, count).map((s) => s.id);
  }

  async geoPos(key: string, member: string): Promise<[number, number] | null> {
    if (this.isConnected()) {
      const result = await this.client!.geopos(key, member);
      if (!result?.[0]) return null;
      const [lng, lat] = result[0] as [string, string];
      return [parseFloat(lng), parseFloat(lat)];
    }
    const pos = this.memoryGeo.get(key)?.get(member);
    return pos ? [pos.lng, pos.lat] : null;
  }

  async hset(key: string, field: string, value: string): Promise<void> {
    if (this.isConnected()) await this.client!.hset(key, field, value);
    else await this.set(`${key}:${field}`, value);
  }

  async hget(key: string, field: string): Promise<string | null> {
    if (this.isConnected()) return this.client!.hget(key, field);
    return this.get(`${key}:${field}`);
  }

  async hgetall(key: string): Promise<Record<string, string>> {
    if (this.isConnected()) return this.client!.hgetall(key);
    return {};
  }

  async hdel(key: string, field: string): Promise<void> {
    if (this.isConnected()) await this.client!.hdel(key, field);
    else await this.del(`${key}:${field}`);
  }

  async publish(channel: string, message: string): Promise<void> {
    if (this.isConnected()) await this.client!.publish(channel, message);
  }
}

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
