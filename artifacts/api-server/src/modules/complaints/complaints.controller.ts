import { Controller, Post, Get, Patch, Param, Body, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ComplaintsService } from './complaints.service';
import { CreateComplaintDto } from './dto/create-complaint.dto';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { RolesGuard } from '../../guards/roles.guard';
import { Roles, UserRole } from '../../decorators/roles.decorator';
import { CurrentUser } from '../../decorators/current-user.decorator';

@ApiTags('Complaints')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT')
@Controller('complaints')
export class ComplaintsController {
  constructor(private readonly complaintsService: ComplaintsService) {}

  @Post()
  @ApiOperation({ summary: 'Raise a complaint for a ride' })
  create(@CurrentUser('id') userId: string, @Body() dto: CreateComplaintDto) {
    return this.complaintsService.create(userId, dto);
  }

  @Get('mine')
  @ApiOperation({ summary: 'Get my complaints' })
  getMine(@CurrentUser('id') userId: string) {
    return this.complaintsService.getUserComplaints(userId);
  }

  @Get()
  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Admin: list all complaints' })
  findAll(@Query('status') status?: string, @Query('page') page = 1, @Query('limit') limit = 20) {
    return this.complaintsService.findAll({ status, page: +page, limit: +limit });
  }

  @Patch(':id/resolve')
  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Admin: resolve a complaint' })
  resolve(@Param('id') id: string, @Body('note') note: string) {
    return this.complaintsService.resolve(id, note);
  }
}
