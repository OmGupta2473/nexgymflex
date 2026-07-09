import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { PaymentStatus } from '../../generated/prisma/enums';
import { randomBytes } from 'crypto'; // Required for collision safety

@Injectable()
export class PaymentsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(gymId: string, userId: string, data: CreatePaymentDto) {
    return this.prisma.$transaction(async (tx) => {
      const member = await tx.member.findFirst({
        where: { id: data.memberId, gymId, deletedAt: null },
      });

      if (!member) throw new BadRequestException('Member not found');

      if (data.membershipId) {
        const membership = await tx.membership.findFirst({
          where: { id: data.membershipId, gymId },
        });
        if (!membership) throw new BadRequestException('Membership not found');
      }

      // Fix: Added random suffix to prevent database unique constraint collisions
      const suffix = randomBytes(3).toString('hex').toUpperCase();
      const receiptNumber = `PAY-${Date.now()}-${suffix}`;

      return tx.payment.create({
        data: {
          gymId,
          memberId: data.memberId,
          membershipId: data.membershipId,
          recordedById: userId,
          amount: Number(data.amount),
          type: data.type,
          method: data.method,
          status: PaymentStatus.COMPLETED,
          receiptNumber,
          notes: data.notes,
        },
      });
    });
  }

  async findAll(gymId: string) {
    return this.prisma.payment.findMany({
      where: { gymId },
      include: { member: true, membership: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(gymId: string, paymentId: string) {
    return this.prisma.payment.findFirst({
      where: { id: paymentId, gymId },
      include: { member: true, membership: true },
    });
  }
}