import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  role?: string;
  driverId?: string;
}

@WebSocketGateway({
  cors: { origin: '*', credentials: true },
  namespace: '/socket',
  path: '/api/socket.io',
})
export class RidesGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;
  private readonly logger = new Logger(RidesGateway.name);

  // Maps for quick lookup
  private userSocketMap = new Map<string, string>(); // userId -> socketId
  private socketUserMap = new Map<string, string>(); // socketId -> userId

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async handleConnection(client: AuthenticatedSocket) {
    try {
      const token =
        client.handshake.auth?.token ||
        client.handshake.headers?.authorization?.split(' ')[1];

      if (token) {
        const payload = this.jwtService.verify(token, {
          secret: this.configService.get<string>('jwt.secret'),
        });
        client.userId = payload.sub;
        client.role = payload.role;
        this.userSocketMap.set(payload.sub, client.id);
        this.socketUserMap.set(client.id, payload.sub);

        // Join role-based room
        await client.join(`role:${payload.role}`);
        await client.join(`user:${payload.sub}`);

        this.logger.log(`Client connected: ${client.id} [${payload.role}] userId=${payload.sub}`);
      } else {
        this.logger.warn(`Unauthenticated connection: ${client.id}`);
      }
    } catch (err) {
      this.logger.warn(`Connection auth failed: ${err.message}`);
    }
  }

  handleDisconnect(client: AuthenticatedSocket) {
    if (client.userId) {
      this.userSocketMap.delete(client.userId);
      this.socketUserMap.delete(client.id);
    }
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('driver:location:update')
  handleDriverLocation(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { lat: number; lng: number; heading?: number; rideId?: string },
  ) {
    if (client.role !== 'DRIVER') return;

    // Broadcast to rider if in an active ride
    if (data.rideId) {
      this.emitToRide(data.rideId, 'driver:location:updated', {
        lat: data.lat,
        lng: data.lng,
        heading: data.heading,
        driverId: client.driverId,
      });
    }
  }

  @SubscribeMessage('ride:join')
  handleJoinRide(@ConnectedSocket() client: AuthenticatedSocket, @MessageBody() rideId: string) {
    client.join(`ride:${rideId}`);
    this.logger.log(`Socket ${client.id} joined ride room ${rideId}`);
  }

  @SubscribeMessage('ride:leave')
  handleLeaveRide(@ConnectedSocket() client: AuthenticatedSocket, @MessageBody() rideId: string) {
    client.leave(`ride:${rideId}`);
  }

  @SubscribeMessage('ping')
  handlePing(@ConnectedSocket() client: AuthenticatedSocket) {
    return { event: 'pong', data: { timestamp: Date.now() } };
  }

  // Public methods for other services to emit events

  emitToUser(userId: string, event: string, data: any) {
    this.server.to(`user:${userId}`).emit(event, data);
  }

  emitToRole(role: string, event: string, data: any) {
    this.server.to(`role:${role}`).emit(event, data);
  }

  emitToRide(rideId: string, event: string, data: any) {
    this.server.to(`ride:${rideId}`).emit(event, data);
  }

  emitNewRideToDrivers(rideData: any) {
    this.server.to('role:DRIVER').emit('ride:new_request', rideData);
  }

  emitRideUpdate(rideId: string, status: string, data: any) {
    this.server.to(`ride:${rideId}`).emit('ride:status_updated', { rideId, status, ...data });
  }
}
