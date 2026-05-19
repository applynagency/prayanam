import {
  Controller, Get, Patch, Delete, Param, Body, UseGuards, Query, Post,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { RidesService } from '../rides/rides.service';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { RolesGuard } from '../../guards/roles.guard';
import { Roles, UserRole } from '../../decorators/roles.decorator';

@ApiTags('Admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@ApiBearerAuth('JWT')
@Controller('admin')
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly ridesService: RidesService,
  ) {}

  @Get('stats')
  @ApiOperation({ summary: 'Get platform-wide stats' })
  getStats() {
    return this.adminService.getStats();
  }

  @Get('users')
  @ApiOperation({ summary: 'List all users with pagination' })
  @ApiQuery({ name: 'page', required: false }) @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'role', required: false }) @ApiQuery({ name: 'search', required: false })
  getUsers(
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Query('role') role?: string,
    @Query('search') search?: string,
  ) {
    return this.adminService.getUsers({ page: +page, limit: +limit, role, search });
  }

  @Get('users/:id')
  @ApiOperation({ summary: 'Get user details' })
  getUser(@Param('id') id: string) {
    return this.adminService.getUserDetails(id);
  }

  @Patch('users/:id/toggle-active')
  @ApiOperation({ summary: 'Activate/deactivate user account' })
  toggleUserActive(@Param('id') id: string) {
    return this.adminService.toggleUserActive(id);
  }

  @Get('drivers')
  @ApiOperation({ summary: 'List all drivers with filters' })
  @ApiQuery({ name: 'page', required: false }) @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'kycStatus', required: false }) @ApiQuery({ name: 'isOnline', required: false })
  getDrivers(
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Query('kycStatus') kycStatus?: string,
    @Query('isOnline') isOnline?: string,
  ) {
    return this.adminService.getDrivers({ page: +page, limit: +limit, kycStatus, isOnline });
  }

  @Patch('drivers/:id/kyc')
  @ApiOperation({ summary: 'Approve/reject driver KYC' })
  updateKyc(@Param('id') id: string, @Body('status') status: string, @Body('note') note?: string) {
    return this.adminService.updateDriverKyc(id, status, note);
  }

  @Get('rides')
  @ApiOperation({ summary: 'List all rides' })
  @ApiQuery({ name: 'page', required: false }) @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'status', required: false })
  getRides(
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Query('status') status?: string,
  ) {
    return this.adminService.getRides({ page: +page, limit: +limit, status });
  }

  @Get('rides/active')
  @ApiOperation({ summary: 'Get all currently active rides' })
  getActiveRides() {
    return this.ridesService.getActiveRides();
  }

  @Get('settings')
  @ApiOperation({ summary: 'Get admin settings' })
  getSettings() {
    return this.adminService.getSettings();
  }

  @Post('settings')
  @ApiOperation({ summary: 'Update admin setting (key-value)' })
  updateSetting(@Body('key') key: string, @Body('value') value: string) {
    return this.adminService.updateSetting(key, value);
  }
}
