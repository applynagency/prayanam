import {
  Controller, Post, Get, Body, Param, UseGuards, HttpCode, HttpStatus, Req, Headers, SetMetadata,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiHeader } from '@nestjs/swagger';
import { Request } from 'express';
import { PaymentsService } from './payments.service';
import { InitiatePaymentDto } from './dto/initiate-payment.dto';
import { VerifyPaymentDto } from './dto/verify-payment.dto';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { CurrentUser } from '../../decorators/current-user.decorator';
import { IS_PUBLIC_KEY } from '../../guards/jwt-auth.guard';

@ApiTags('Payments')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('initiate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Initiate payment for a ride (UPI/Card)' })
  initiatePayment(@CurrentUser('id') userId: string, @Body() dto: InitiatePaymentDto) {
    return this.paymentsService.initiatePayment(userId, dto);
  }

  @Post('verify')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify Razorpay payment signature' })
  verifyPayment(@CurrentUser('id') userId: string, @Body() dto: VerifyPaymentDto) {
    return this.paymentsService.verifyPayment(userId, dto);
  }

  @Get('ride/:rideId')
  @ApiOperation({ summary: 'Get payment details for a ride' })
  getPayment(@Param('rideId') rideId: string) {
    return this.paymentsService.getPaymentByRide(rideId);
  }

  @Post('webhook/razorpay')
  @SetMetadata(IS_PUBLIC_KEY, true)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Razorpay webhook (payment.captured, refund.processed)' })
  @ApiHeader({ name: 'x-razorpay-signature', required: true })
  handleWebhook(
    @Req() req: Request & { rawBody?: Buffer },
    @Headers('x-razorpay-signature') signature: string,
    @Body() body: any,
  ) {
    const rawBody = req.rawBody?.toString() || JSON.stringify(body);
    return this.paymentsService.handleWebhook(rawBody, signature);
  }
}
