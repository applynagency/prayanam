import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
  WsException,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { GeoLocationService } from '../geo/geo-location.service';
import { RedisService } from '../../redis/redis.service';
import { AppLoggerService } from '../logging/app-logger.service';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  role?: string;
  driverId?: string;
}

@WebSocketGateway({
  cors: { origin: process.env.CORS_ORIGIN || '*', credentials: true },
  namespace: '/socket',
  path: '/api/socket.io',
  pingInterval: 15000,
  pingTimeout: 20000,
  connectionStateRecovery: {
    maxDisconnectionDuration: 2 * 60 * 1000,
    skipMiddlewares: true,
  },
})
export class RidesGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;
  private readonly logger = new Logger(RidesGateway.name);
  private readonly OFFLINE_QUEUE_PREFIX = 'socket:offline:';

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
    private readonly geo: GeoLocationService,
    private readonly redis: RedisService,
    private readonly appLogger: AppLoggerService,
  ) {}

  async handleConnection(client: AuthenticatedSocket) {
    try {
      const token =
        client.handshake.auth?.token ||
        client.handshake.headers?.authorization?.split(' ')[1];

      if (!token) {
        this.logger.warn(`Unauthenticated connection: ${client.id}`);
        return;
      }

      const payload = this.jwtService.verify(token, {
        secret: this.configService.get<string>('jwt.secret'),
      });

      client.userId = payload.sub;
      client.role = payload.role;

      if (payload.role === 'DRIVER') {
        const driver = await this.prisma.driver.findUnique({ where: { userId: payload.sub } });
        client.driverId = driver?.id;
        if (driver) await client.join(`driver:${driver.id}`);
      }

      await client.join(`role:${payload.role}`);
      await client.join(`user:${payload.sub}`);
      await client.join(`rider:${payload.sub}`);

      await this.flushOfflineEvents(client.userId!);

      this.logger.log(`Connected ${client.id} [${payload.role}] user=${payload.sub}`);
    } catch (err: any) {
      this.appLogger.socketFailure(client.id, err.message);
      client.disconnect(true);
    }
  }

  async handleDisconnect(client: AuthenticatedSocket) {
    if (client.driverId) {
      this.appLogger.driverDisconnect(client.driverId);
    }
    this.logger.log(`Disconnected ${client.id}`);
  }

  @SubscribeMessage('driver:heartbeat')
  async handleHeartbeat(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { lat: number; lng: number; speed?: number },
  ) {
    if (client.role !== 'DRIVER' || !client.driverId) {
      throw new WsException('Unauthorized');
    }
    await this.geo.recordHeartbeat(client.driverId, data.lat, data.lng, data.speed);
    return { event: 'driver:heartbeat:ack', data: { ok: true, ts: Date.now() } };
  }

  @SubscribeMessage('driver:location')
  async handleDriverLocation(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { lat: number; lng: number; heading?: number; rideId?: string; speed?: number },
  ) {
    if (client.role !== 'DRIVER' || !client.driverId) return;

    await this.geo.recordHeartbeat(client.driverId, data.lat, data.lng, data.speed);

    if (data.rideId) {
      this.emitToRide(data.rideId, 'driver:location', {
        lat: data.lat,
        lng: data.lng,
        heading: data.heading,
        driverId: client.driverId,
      });
    }
    return { event: 'driver:location:ack', data: { ok: true } };
  }

  @SubscribeMessage('ride:join')
  handleJoinRide(@ConnectedSocket() client: AuthenticatedSocket, @MessageBody() rideId: string) {
    client.join(`ride:${rideId}`);
    return { event: 'ride:join:ack', data: { rideId } };
  }

  @SubscribeMessage('ride:leave')
  handleLeaveRide(@ConnectedSocket() client: AuthenticatedSocket, @MessageBody() rideId: string) {
    client.leave(`ride:${rideId}`);
    return { event: 'ride:leave:ack', data: { rideId } };
  }

  @SubscribeMessage('ping')
  handlePing() {
    return { event: 'pong', data: { timestamp: Date.now() } };
  }

  emitToUser(userId: string, event: string, data: unknown) {
    const delivered = this.server.to(`user:${userId}`).emit(event, data);
    if (!delivered) this.queueOfflineEvent(userId, event, data);
  }

  emitToRole(role: string, event: string, data: unknown) {
    this.server.to(`role:${role}`).emit(event, data);
  }

  emitToRide(rideId: string, event: string, data: unknown) {
    this.server.to(`ride:${rideId}`).emit(event, data);
  }

  emitNewRideToDrivers(rideData: unknown) {
    this.server.to('role:DRIVER').emit('ride:request', rideData);
  }

  emitRideUpdate(rideId: string, status: string, data: Record<string, unknown>) {
    this.emitToRide(rideId, 'ride:update', { rideId, status, ...data });
  }

  private async queueOfflineEvent(userId: string, event: string, data: unknown) {
    const key = `${this.OFFLINE_QUEUE_PREFIX}${userId}`;
    const queue = JSON.parse((await this.redis.get(key)) || '[]');
    queue.push({ event, data, at: Date.now() });
    await this.redis.set(key, JSON.stringify(queue.slice(-50)), 86400);
  }

  private async flushOfflineEvents(userId: string) {
    const key = `${this.OFFLINE_QUEUE_PREFIX}${userId}`;
    const raw = await this.redis.get(key);
    if (!raw) return;
    const queue = JSON.parse(raw) as { event: string; data: unknown }[];
    for (const item of queue) {
      this.server.to(`user:${userId}`).emit(item.event, item.data);
    }
    await this.redis.del(key);
  }
}
