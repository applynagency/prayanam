import { RideStatus } from '@prisma/client';
import { RideStateMachineService } from './ride-state-machine.service';

describe('RideStateMachineService', () => {
  const prisma = {
    ride: { findUnique: jest.fn(), update: jest.fn() },
  } as any;
  const audit = { log: jest.fn() } as any;
  let service: RideStateMachineService;

  beforeEach(() => {
    service = new RideStateMachineService(prisma, audit);
  });

  it('allows SEARCHING -> ACCEPTED', () => {
    expect(service.canTransition(RideStatus.SEARCHING, RideStatus.ACCEPTED)).toBe(true);
  });

  it('allows any active state -> CANCELLED', () => {
    expect(service.canTransition(RideStatus.ACCEPTED, RideStatus.CANCELLED)).toBe(true);
    expect(service.canTransition(RideStatus.STARTED, RideStatus.CANCELLED)).toBe(true);
  });

  it('blocks COMPLETED -> STARTED', () => {
    expect(service.canTransition(RideStatus.COMPLETED, RideStatus.STARTED)).toBe(false);
  });

  it('blocks CANCELLED -> ACCEPTED', () => {
    expect(service.canTransition(RideStatus.CANCELLED, RideStatus.ACCEPTED)).toBe(false);
  });
});
