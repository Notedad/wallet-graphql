import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service.js';
import type { User } from './user.model.js';

function totalCents(rows: { amount: number }[]): number {
  return rows.reduce((sum, row) => sum + Math.round(row.amount * 100), 0);
}

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}

  async getUser(name: string): Promise<User | null> {
    const user = await this.prisma.user.findFirst({
      where: { name },
      orderBy: { id: 'asc' },
      select: {
        name: true,
        accounts: {
          orderBy: { id: 'asc' },
          select: {
            id: true,
            currency: true,
            incoming: {
              where: { status: 'COMPLETED' },
              select: { amount: true },
            },
            outgoing: {
              where: {
                OR: [
                  { status: 'COMPLETED' },
                  {
                    status: 'HELD',
                    children: {
                      none: { status: { in: ['COMPLETED', 'FAILED'] } },
                    },
                  },
                ],
              },
              select: { amount: true, status: true },
            },
          },
        },
      },
    });
    if (!user) return null;

    return {
      name: user.name,
      accounts: user.accounts.map(({ id, currency, incoming, outgoing }) => {
        const debits = outgoing.filter((tx) => tx.status === 'COMPLETED');
        const holds = outgoing.filter((tx) => tx.status === 'HELD');
        const balance = totalCents(incoming) - totalCents(debits);
        return {
          id,
          currency,
          balance: balance / 100,
          available: (balance - totalCents(holds)) / 100,
        };
      }),
    };
  }
}
