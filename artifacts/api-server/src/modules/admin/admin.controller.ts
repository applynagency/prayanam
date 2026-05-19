import {
  Controller, Get, Patch, Delete, Param, Body, UseGuards, Query, Post,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { RidesService } from '../rides/rides.service';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { RolesGuard } from '../../guards/roles.guard';
import { Roles, UserRole } from '../../decorators/roles.decorator';
import { CurrentUser } from '../../decorators/current-user.decorator';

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
  @ApiOperation({ summary: 'Ban/suspend or activate user account' })
  toggleUserActive(@Param('id') id: string, @CurrentUser('id') adminId: string) {
    return this.adminService.toggleUserActive(id, adminId);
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
  updateKyc(
    @Param('id') id: string,
    @Body('status') status: string,
    @CurrentUser('id') adminId: string,
    @Body('note') note?: string,
  ) {
    return this.adminService.updateDriverKyc(id, status, adminId, note);
  }

  @Patch('drivers/:id/suspend')
  @ApiOperation({ summary: 'Suspend driver' })
  suspendDriver(
    @Param('id') id: string,
    @CurrentUser('id') adminId: string,
    @Body('reason') reason: string,
  ) {
    return this.adminService.suspendDriver(id, adminId, reason);
  }

  @Patch('drivers/:id/unsuspend')
  @ApiOperation({ summary: 'Unsuspend driver' })
  unsuspendDriver(@Param('id') id: string, @CurrentUser('id') adminId: string) {
    return this.adminService.unsuspendDriver(id, adminId);
  }

  @Post('rides/:id/force-cancel')
  @ApiOperation({ summary: 'Force cancel ride' })
  forceCancel(
    @Param('id') id: string,
    @CurrentUser('id') adminId: string,
    @Body('reason') reason?: string,
  ) {
    return this.ridesService.adminForceCancel(id, adminId, reason || 'Admin cancelled');
  }

  @Post('rides/:id/force-complete')
  @ApiOperation({ summary: 'Force complete ride' })
  forceComplete(@Param('id') id: string, @CurrentUser('id') adminId: string) {
    return this.ridesService.adminForceComplete(id, adminId);
  }

  @Post('drivers/:id/payout')
  @ApiOperation({ summary: 'Manual driver payout' })
  manualPayout(
    @Param('id') id: string,
    @CurrentUser('id') adminId: string,
    @Body('amount') amount: number,
  ) {
    return this.adminService.manualPayout(id, amount, adminId);
  }

  @Post('settings/surge')
  @ApiOperation({ summary: 'Set city surge pricing multiplier' })
  setSurge(
    @CurrentUser('id') adminId: string,
    @Body('city') city: string,
    @Body('multiplier') multiplier: number,
  ) {
    return this.adminService.updateSurgePricing(city, multiplier, adminId);
  }

  @Get('fraud-reports')
  @ApiOperation({ summary: 'List open fraud reports' })
  getFraudReports(@Query('page') page = 1, @Query('limit') limit = 20) {
    return this.adminService.getFraudReports(+page, +limit);
  }

  @Patch('fraud-reports/:id/resolve')
  @ApiOperation({ summary: 'Resolve fraud report' })
  resolveFraud(@Param('id') id: string, @CurrentUser('id') adminId: string) {
    return this.adminService.resolveFraudReport(id, adminId);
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
  updateSetting(
    @Body('key') key: string,
    @Body('value') value: string,
    @CurrentUser('id') adminId: string,
    @Body('city') city?: string,
  ) {
    return this.adminService.updateSetting(key, value, city, adminId);
  }
}
