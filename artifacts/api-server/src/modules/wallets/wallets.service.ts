import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class WalletsService {
  constructor(private readonly prisma: PrismaService) {}

  async getWallet(userId: string) {
    const wallet = await this.prisma.wallet.findUnique({
      where: { userId },
      include: { transactions: { orderBy: { createdAt: 'desc' }, take: 20 } },
    });
    if (!wallet) {
      return this.prisma.wallet.create({ data: { userId, balance: 0 } });
    }
    return wallet;
  }

  async getTransactions(userId: string) {
    const wallet = await this.prisma.wallet.findUnique({ where: { userId } });
    if (!wallet) throw new NotFoundException('Wallet not found');
    return this.prisma.transaction.findMany({
      where: { walletId: wallet.id },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  async addMoney(userId: string, amount: number, paymentMethod = 'UPI') {
    if (amount <= 0) throw new BadRequestException('Amount must be positive');

    const wallet = await this.ensureWallet(userId);
    const updated = await this.prisma.wallet.update({
      where: { id: wallet.id },
      data: {
        balance: { increment: amount },
        transactions: {
          create: {
            type: 'CREDIT',
            amount,
            description: `Wallet top-up via ${paymentMethod}`,
            status: 'SUCCESS',
          },
        },
      },
    });
    return { message: 'Money added successfully', balance: updated.balance };
  }

  async deductMoney(userId: string, amount: number, description: string, referenceId?: string) {
    const wallet = await this.ensureWallet(userId);
    if (wallet.balance < amount) throw new BadRequestException('Insufficient wallet balance');

    return this.prisma.wallet.update({
      where: { id: wallet.id },
      data: {
        balance: { decrement: amount },
        transactions: {
          create: { type: 'DEBIT', amount, description, status: 'SUCCESS', referenceId },
        },
      },
    });
  }

  async creditMoney(userId: string, amount: number, description: string, referenceId?: string) {
    const wallet = await this.ensureWallet(userId);
    return this.prisma.wallet.update({
      where: { id: wallet.id },
      data: {
        balance: { increment: amount },
        transactions: {
          create: { type: 'CREDIT', amount, description, status: 'SUCCESS', referenceId },
        },
      },
    });
  }

  async cashout(userId: string, amount: number) {
    if (!amount || amount <= 0) throw new BadRequestException('Invalid cashout amount');
    const wallet = await this.ensureWallet(userId);
    if (wallet.balance < amount) throw new BadRequestException('Insufficient balance');

    await this.prisma.wallet.update({
      where: { id: wallet.id },
      data: {
        balance: { decrement: amount },
        transactions: {
          create: { type: 'DEBIT', amount, description: 'Cashout to bank account', status: 'SUCCESS' },
        },
      },
    });
    return { message: `₹${amount} cashout initiated. Will be credited within 24h.` };
  }

  private async ensureWallet(userId: string) {
    let wallet = await this.prisma.wallet.findUnique({ where: { userId } });
    if (!wallet) wallet = await this.prisma.wallet.create({ data: { userId, balance: 0 } });
    return wallet;
  }
}
