import { IsString, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateComplaintDto {
  @ApiProperty() @IsString() rideId: string;
  @ApiProperty({ enum: ['RUDE_DRIVER', 'OVERCHARGED', 'ROUTE_ISSUE', 'VEHICLE_ISSUE', 'SAFETY', 'OTHER'] })
  @IsString() type: string;
  @ApiProperty() @IsString() description: string;
}
