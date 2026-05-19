import {
  Controller, Get, Patch, Body, UseGuards, Param, Post,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { DriversService } from './drivers.service';
import { UpdateDriverProfileDto } from './dto/update-driver-profile.dto';
import { UpdateLocationDto } from './dto/update-location.dto';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { RolesGuard } from '../../guards/roles.guard';
import { Roles, UserRole } from '../../decorators/roles.decorator';
import { CurrentUser } from '../../decorators/current-user.decorator';

@ApiTags('Drivers')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('JWT')
@Controller('drivers')
export class DriversController {
  constructor(private readonly driversService: DriversService) {}

  @Get('profile')
  @Roles(UserRole.DRIVER)
  @ApiOperation({ summary: 'Get driver profile with earnings' })
  getProfile(@CurrentUser('id') userId: string) {
    return this.driversService.getProfile(userId);
  }

  @Patch('profile')
  @Roles(UserRole.DRIVER)
  @ApiOperation({ summary: 'Update driver profile / vehicle info' })
  updateProfile(@CurrentUser('id') userId: string, @Body() dto: UpdateDriverProfileDto) {
    return this.driversService.updateProfile(userId, dto);
  }

  @Post('toggle-online')
  @Roles(UserRole.DRIVER)
  @ApiOperation({ summary: 'Toggle driver online/offline status' })
  toggleOnline(@CurrentUser('id') userId: string) {
    return this.driversService.toggleOnline(userId);
  }

  @Post('location')
  @Roles(UserRole.DRIVER)
  @ApiOperation({ summary: 'Update driver real-time location' })
  updateLocation(@CurrentUser('id') userId: string, @Body() dto: UpdateLocationDto) {
    return this.driversService.updateLocation(userId, dto);
  }

  @Get('earnings')
  @Roles(UserRole.DRIVER)
  @ApiOperation({ summary: 'Get driver earnings summary' })
  getEarnings(@CurrentUser('id') userId: string) {
    return this.driversService.getEarnings(userId);
  }

  @Get('ride-history')
  @Roles(UserRole.DRIVER)
  @ApiOperation({ summary: 'Get driver ride history' })
  getRideHistory(@CurrentUser('id') userId: string) {
    return this.driversService.getRideHistory(userId);
  }

  @Get('ratings')
  @Roles(UserRole.DRIVER)
  @ApiOperation({ summary: 'Get driver ratings and reviews' })
  getRatings(@CurrentUser('id') userId: string) {
    return this.driversService.getRatings(userId);
  }
}
