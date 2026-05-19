import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { MapsService } from './maps.service';
import { AutocompleteDto, DirectionsDto, GeocodeDto, ReverseGeocodeDto } from './dto/maps.dto';

@ApiTags('Maps')
@Controller('maps')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT')
export class MapsController {
  constructor(private readonly mapsService: MapsService) {}

  @Post('autocomplete')
  @ApiOperation({ summary: 'Address autocomplete (Google Places)' })
  autocomplete(@Body() dto: AutocompleteDto) {
    return this.mapsService.autocomplete(dto.input, dto.lat, dto.lng);
  }

  @Get('reverse-geocode')
  @ApiOperation({ summary: 'Reverse geocode coordinates to address' })
  reverseGeocode(@Query() dto: ReverseGeocodeDto) {
    return this.mapsService.reverseGeocode(+dto.lat, +dto.lng);
  }

  @Post('geocode')
  @ApiOperation({ summary: 'Geocode address to coordinates' })
  geocode(@Body() dto: GeocodeDto) {
    return this.mapsService.geocode(dto.address);
  }

  @Post('directions')
  @ApiOperation({ summary: 'Get route directions and polyline' })
  directions(@Body() dto: DirectionsDto) {
    return this.mapsService.getDirections(dto.originLat, dto.originLng, dto.destLat, dto.destLng);
  }

  @Post('eta')
  @ApiOperation({ summary: 'Calculate ETA between two points' })
  eta(@Body() dto: DirectionsDto) {
    return this.mapsService.calculateEta(dto.originLat, dto.originLng, dto.destLat, dto.destLng);
  }

  @Get('suggestions')
  @ApiOperation({ summary: 'Pickup/drop location suggestions near coordinates' })
  suggestions(@Query('lat') lat: number, @Query('lng') lng: number) {
    return this.mapsService.getPickupDropSuggestions(+lat, +lng);
  }
}
