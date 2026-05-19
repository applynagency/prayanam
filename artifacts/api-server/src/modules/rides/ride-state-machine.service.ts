import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { RideStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

const ALLOWED_TRANSITIONS: Record<RideStatus, RideStatus[]> = {
  [RideStatus.SEARCHING]: [RideStatus.ACCEPTED, RideStatus.CANCELLED],
  [RideStatus.ACCEPTED]: [RideStatus.ARRIVED, RideStatus.CANCELLED],
  [RideStatus.ARRIVED]: [RideStatus.STARTED, RideStatus.CANCELLED],
  [RideStatus.STARTED]: [RideStatus.COMPLETED, RideStatus.CANCELLED],
  [RideStatus.COMPLETED]: [],
  [RideStatus.CANCELLED]: [],
};

@Injectable()
export class RideStateMachineService {
  private readonly logger = new Logger(RideStateMachineService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  canTransition(from: RideStatus, to: RideStatus): boolean {
    if (to === RideStatus.CANCELLED) {
      return ![RideStatus.COMPLETED, RideStatus.CANCELLED].includes(from);
    }
    return ALLOWED_TRANSITIONS[from]?.includes(to) ?? false;
  }

  async transition(
    rideId: string,
    to: RideStatus,
    options?: { actorId?: string; note?: string; force?: boolean },
  ) {
    const ride = await this.prisma.ride.findUnique({ where: { id: rideId } });
    if (!ride) throw new BadRequestException('Ride not found');

    if (!options?.force && !this.canTransition(ride.status, to)) {
      throw new BadRequestException(
        `Invalid transition from ${ride.status} to ${to}`,
      );
    }

    const updated = await this.prisma.ride.update({
      where: { id: rideId },
      data: {
        status: to,
        ...(to === RideStatus.STARTED && !ride.startedAt && { startedAt: new Date() }),
        ...(to === RideStatus.COMPLETED && { completedAt: new Date() }),
        ...(to === RideStatus.CANCELLED && options?.note && { cancellationReason: options.note }),
        statusLogs: { create: { status: to, note: options?.note } },
        events: { create: { event: `STATUS_${to}`, payload: { actorId: options?.actorId } } },
      },
    });

    await this.audit.log({
      userId: options?.actorId !== 'system' ? options?.actorId : undefined,
      action: `RIDE_${to}`,
      entity: 'Ride',
      entityId: rideId,
      metadata: { from: ride.status, to, note: options?.note },
    });

    this.logger.log(`Ride ${rideId}: ${ride.status} -> ${to}`);
    return updated;
  }
}
