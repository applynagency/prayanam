import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { WalletsService } from './wallets.service';
import { AddMoneyDto } from './dto/add-money.dto';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { CurrentUser } from '../../decorators/current-user.decorator';

@ApiTags('Wallets')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT')
@Controller('wallets')
export class WalletsController {
  constructor(private readonly walletsService: WalletsService) {}

  @Get()
  @ApiOperation({ summary: 'Get wallet balance and details' })
  getWallet(@CurrentUser('id') userId: string) {
    return this.walletsService.getWallet(userId);
  }

  @Get('transactions')
  @ApiOperation({ summary: 'Get transaction history' })
  getTransactions(@CurrentUser('id') userId: string) {
    return this.walletsService.getTransactions(userId);
  }

  @Post('add-money')
  @ApiOperation({ summary: 'Add money to wallet' })
  addMoney(@CurrentUser('id') userId: string, @Body() dto: AddMoneyDto) {
    return this.walletsService.addMoney(userId, dto.amount, dto.paymentMethod);
  }

  @Post('cashout')
  @ApiOperation({ summary: 'Cashout wallet balance to bank (drivers)' })
  cashout(@CurrentUser('id') userId: string, @Body('amount') amount: number) {
    return this.walletsService.cashout(userId, amount);
  }
}
