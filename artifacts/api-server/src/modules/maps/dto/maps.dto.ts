import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString, MinLength } from 'class-validator';

export class AutocompleteDto {
  @ApiProperty({ example: 'MG Road Bangalore' })
  @IsString()
  @MinLength(2)
  input: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  lat?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  lng?: number;
}

export class ReverseGeocodeDto {
  @ApiProperty()
  @IsNumber()
  lat: number;

  @ApiProperty()
  @IsNumber()
  lng: number;
}

export class DirectionsDto {
  @ApiProperty()
  @IsNumber()
  originLat: number;

  @ApiProperty()
  @IsNumber()
  originLng: number;

  @ApiProperty()
  @IsNumber()
  destLat: number;

  @ApiProperty()
  @IsNumber()
  destLng: number;
}

export class GeocodeDto {
  @ApiProperty()
  @IsString()
  address: string;
}
