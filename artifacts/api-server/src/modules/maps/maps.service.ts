import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RedisService } from '../../redis/redis.service';
import * as crypto from 'crypto';

@Injectable()
export class MapsService {
  private readonly logger = new Logger(MapsService.name);
  private readonly baseUrl = 'https://maps.googleapis.com/maps/api';

  constructor(
    private readonly config: ConfigService,
    private readonly redis: RedisService,
  ) {}

  private get apiKey(): string {
    const key = this.config.get<string>('maps.apiKey');
    if (!key) throw new BadRequestException('Google Maps API key not configured');
    return key;
  }

  private cacheKey(prefix: string, params: Record<string, unknown>): string {
    const hash = crypto.createHash('md5').update(JSON.stringify(params)).digest('hex');
    return `maps:${prefix}:${hash}`;
  }

  private async cachedFetch<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
    const ttl = this.config.get<number>('maps.cacheTtl', 300);
    const cached = await this.redis.get(key);
    if (cached) return JSON.parse(cached) as T;
    const result = await fetcher();
    await this.redis.set(key, JSON.stringify(result), ttl);
    return result;
  }

  async autocomplete(input: string, lat?: number, lng?: number) {
    const params = new URLSearchParams({
      input,
      key: this.apiKey,
      components: 'country:in',
    });
    if (lat !== undefined && lng !== undefined) {
      params.set('location', `${lat},${lng}`);
      params.set('radius', '50000');
    }
    const key = this.cacheKey('autocomplete', { input, lat, lng });
    return this.cachedFetch(key, async () => {
      const res = await fetch(`${this.baseUrl}/place/autocomplete/json?${params}`);
      const data = await res.json();
      if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
        this.logger.warn(`Places autocomplete: ${data.status}`);
      }
      return (data.predictions || []).map((p: any) => ({
        placeId: p.place_id,
        description: p.description,
        mainText: p.structured_formatting?.main_text,
        secondaryText: p.structured_formatting?.secondary_text,
      }));
    });
  }

  async reverseGeocode(lat: number, lng: number) {
    const key = this.cacheKey('reverse', { lat, lng });
    return this.cachedFetch(key, async () => {
      const params = new URLSearchParams({ latlng: `${lat},${lng}`, key: this.apiKey });
      const res = await fetch(`${this.baseUrl}/geocode/json?${params}`);
      const data = await res.json();
      const result = data.results?.[0];
      return {
        formattedAddress: result?.formatted_address,
        placeId: result?.place_id,
        components: result?.address_components,
      };
    });
  }

  async geocode(address: string) {
    const params = new URLSearchParams({ address, key: this.apiKey });
    const res = await fetch(`${this.baseUrl}/geocode/json?${params}`);
    const data = await res.json();
    const loc = data.results?.[0]?.geometry?.location;
    if (!loc) throw new BadRequestException('Address not found');
    return {
      lat: loc.lat,
      lng: loc.lng,
      formattedAddress: data.results[0].formatted_address,
      placeId: data.results[0].place_id,
    };
  }

  async getDirections(
    originLat: number,
    originLng: number,
    destLat: number,
    destLng: number,
  ) {
    const cacheParams = { originLat, originLng, destLat, destLng };
    const key = this.cacheKey('directions', cacheParams);
    return this.cachedFetch(key, async () => {
      const params = new URLSearchParams({
        origin: `${originLat},${originLng}`,
        destination: `${destLat},${destLng}`,
        key: this.apiKey,
        mode: 'driving',
      });
      const res = await fetch(`${this.baseUrl}/directions/json?${params}`);
      const data = await res.json();
      const route = data.routes?.[0];
      if (!route) throw new BadRequestException('No route found');
      const leg = route.legs[0];
      return {
        distanceKm: +(leg.distance.value / 1000).toFixed(2),
        durationMinutes: Math.ceil(leg.duration.value / 60),
        polyline: route.overview_polyline?.points,
        bounds: route.bounds,
        steps: leg.steps?.map((s: any) => ({
          instruction: s.html_instructions?.replace(/<[^>]+>/g, ''),
          distance: s.distance.text,
          duration: s.duration.text,
        })),
      };
    });
  }

  async getDistanceMatrix(
    origins: { lat: number; lng: number }[],
    destinations: { lat: number; lng: number }[],
  ) {
    const originStr = origins.map((o) => `${o.lat},${o.lng}`).join('|');
    const destStr = destinations.map((d) => `${d.lat},${d.lng}`).join('|');
    const key = this.cacheKey('matrix', { originStr, destStr });
    return this.cachedFetch(key, async () => {
      const params = new URLSearchParams({
        origins: originStr,
        destinations: destStr,
        key: this.apiKey,
        mode: 'driving',
      });
      const res = await fetch(`${this.baseUrl}/distancematrix/json?${params}`);
      const data = await res.json();
      return data.rows?.map((row: any, i: number) => ({
        originIndex: i,
        elements: row.elements?.map((el: any, j: number) => ({
          destinationIndex: j,
          distanceKm: el.distance?.value ? +(el.distance.value / 1000).toFixed(2) : null,
          durationMinutes: el.duration?.value ? Math.ceil(el.duration.value / 60) : null,
          status: el.status,
        })),
      }));
    });
  }

  async calculateEta(originLat: number, originLng: number, destLat: number, destLng: number) {
    const directions = await this.getDirections(originLat, originLng, destLat, destLng);
    return {
      etaMinutes: directions.durationMinutes,
      distanceKm: directions.distanceKm,
      polyline: directions.polyline,
    };
  }

  async getPickupDropSuggestions(lat: number, lng: number) {
    const reverse = await this.reverseGeocode(lat, lng);
    const nearby = await this.autocomplete(reverse.formattedAddress || 'nearby', lat, lng);
    return { currentLocation: reverse, suggestions: nearby.slice(0, 8) };
  }
}
