"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserRepository = void 0;
const db_1 = require("@/lib/db");
class UserRepository {
    static async findById(id) {
        return db_1.db.user.findUnique({ where: { id } });
    }
    static async findByEmail(email) {
        return db_1.db.user.findUnique({ where: { email: email.toLowerCase().trim() } });
    }
    static async getAllUsers(where) {
        return db_1.db.user.findMany({
            where,
            orderBy: { createdAt: 'desc' }
        });
    }
    static async updateUserRole(id, role) {
        return db_1.db.user.update({
            where: { id },
            data: { role }
        });
    }
}
exports.UserRepository = UserRepository;
