import {
  Controller, Get, Patch, Body, UseGuards, Delete, Param,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { CreateSavedLocationDto } from './dto/saved-location.dto';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { CurrentUser } from '../../decorators/current-user.decorator';

@ApiTags('Riders')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('profile')
  @ApiOperation({ summary: 'Get current user profile with wallet' })
  getProfile(@CurrentUser('id') userId: string) {
    return this.usersService.getProfile(userId);
  }

  @Patch('profile')
  @ApiOperation({ summary: 'Update profile (name, email, avatar)' })
  updateProfile(@CurrentUser('id') userId: string, @Body() dto: UpdateProfileDto) {
    return this.usersService.updateProfile(userId, dto);
  }

  @Get('saved-locations')
  @ApiOperation({ summary: 'Get saved locations' })
  getSavedLocations(@CurrentUser('id') userId: string) {
    return this.usersService.getSavedLocations(userId);
  }

  @Delete('saved-locations/:id')
  @ApiOperation({ summary: 'Delete a saved location' })
  deleteSavedLocation(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.usersService.deleteSavedLocation(userId, id);
  }

  @Get('ride-history')
  @ApiOperation({ summary: 'Get ride history with pagination' })
  getRideHistory(@CurrentUser('id') userId: string) {
    return this.usersService.getRideHistory(userId);
  }
}
