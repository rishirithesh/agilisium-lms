import { db } from '@/lib/db';
import { User, Prisma } from '@prisma/client';

export class UserRepository {
  static async findById(id: string): Promise<User | null> {
    return db.user.findUnique({ where: { id } });
  }

  static async findByEmail(email: string): Promise<User | null> {
    return db.user.findUnique({ where: { email: email.toLowerCase().trim() } });
  }

  static async getAllUsers(where?: Prisma.UserWhereInput): Promise<User[]> {
    return db.user.findMany({ 
      where,
      orderBy: { createdAt: 'desc' } 
    });
  }

  static async updateUserRole(id: string, role: Prisma.EnumRoleFilter | any): Promise<User> {
    return db.user.update({
      where: { id },
      data: { role }
    });
  }
}