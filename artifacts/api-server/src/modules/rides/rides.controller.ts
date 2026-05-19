import {
  Controller, Post, Get, Patch, Body, Param, UseGuards, HttpCode, HttpStatus, SetMetadata,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RidesService } from './rides.service';
import { CreateRideDto } from './dto/create-ride.dto';
import { EstimateFareDto } from './dto/estimate-fare.dto';
import { UpdateRideStatusDto } from './dto/update-ride-status.dto';
import { RateRideDto } from './dto/rate-ride.dto';
import { JwtAuthGuard, IS_PUBLIC_KEY } from '../../guards/jwt-auth.guard';
import { RolesGuard } from '../../guards/roles.guard';
import { Roles, UserRole } from '../../decorators/roles.decorator';
import { CurrentUser } from '../../decorators/current-user.decorator';

@ApiTags('Rides')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT')
@Controller('rides')
export class RidesController {
  constructor(private readonly ridesService: RidesService) {}

  @Post('estimate')
  @SetMetadata(IS_PUBLIC_KEY, true)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Estimate fare before booking (public)' })
  estimateFare(@Body() dto: EstimateFareDto) {
    return this.ridesService.estimateFare(dto);
  }

  @Post()
  @Roles(UserRole.RIDER)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Book a ride' })
  createRide(@CurrentUser('id') userId: string, @Body() dto: CreateRideDto) {
    return this.ridesService.createRide(userId, dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get ride details by ID' })
  getRide(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.ridesService.getRideById(id, userId);
  }

  @Patch(':id/accept')
  @Roles(UserRole.DRIVER)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Driver accepts a ride request' })
  acceptRide(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.ridesService.acceptRide(id, userId);
  }

  @Patch(':id/arrived')
  @Roles(UserRole.DRIVER)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Driver marks arrived at pickup' })
  markArrived(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.ridesService.updateStatus(id, userId, 'ARRIVED');
  }

  @Patch(':id/start')
  @Roles(UserRole.DRIVER)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Driver starts the ride' })
  startRide(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.ridesService.updateStatus(id, userId, 'STARTED');
  }

  @Patch(':id/complete')
  @Roles(UserRole.DRIVER)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Driver completes the ride' })
  completeRide(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.ridesService.completeRide(id, userId);
  }

  @Patch(':id/cancel')
  @ApiOperation({ summary: 'Cancel a ride (rider or driver)' })
  cancelRide(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @Body('reason') reason?: string,
  ) {
    return this.ridesService.cancelRide(id, userId, reason);
  }

  @Post(':id/rate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Rate a completed ride' })
  rateRide(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @Body() dto: RateRideDto,
  ) {
    return this.ridesService.rateRide(id, userId, dto);
  }
}
