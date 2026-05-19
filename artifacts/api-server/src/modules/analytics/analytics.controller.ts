import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { RolesGuard } from '../../guards/roles.guard';
import { Roles, UserRole } from '../../decorators/roles.decorator';

@ApiTags('Analytics')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@ApiBearerAuth('JWT')
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('rides')
  @ApiOperation({ summary: 'Rides trend (last 30 days)' })
  getRidesTrend() {
    return this.analyticsService.getRidesTrend();
  }

  @Get('revenue')
  @ApiOperation({ summary: 'Revenue trend (last 12 months)' })
  getRevenueTrend() {
    return this.analyticsService.getRevenueTrend();
  }

  @Get('ride-types')
  @ApiOperation({ summary: 'Ride type distribution' })
  getRideTypeBreakdown() {
    return this.analyticsService.getRideTypeBreakdown();
  }

  @Get('top-drivers')
  @ApiOperation({ summary: 'Top 10 drivers by earnings' })
  getTopDrivers() {
    return this.analyticsService.getTopDrivers();
  }

  @Get('heatmap')
  @ApiOperation({ summary: 'Pickup location heatmap data' })
  getHeatmap() {
    return this.analyticsService.getPickupHeatmap();
  }
}
