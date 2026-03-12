import { db } from '@/lib/db';
import bcrypt from 'bcryptjs';

const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS || '12', 10);

const TABLE = 'users';

const User = {
  async create({ email, password, name, organizationId, role = 'member' }) {
    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const [user] = await db(TABLE)
      .insert({
        email: email.toLowerCase().trim(),
        password_hash: passwordHash,
        name,
        organization_id: organizationId,
        role,
      })
      .returning(['id', 'email', 'name', 'role', 'organization_id', 'created_at']);
    return user;
  },

  async findByEmail(email) {
    return db(TABLE).where({ email: email.toLowerCase().trim() }).first();
  },

  async findById(id) {
    return db(TABLE)
      .select('id', 'email', 'name', 'role', 'organization_id', 'avatar_url', 'created_at')
      .where({ id })
      .first();
  },

  async verifyPassword(plaintext, hash) {
    return bcrypt.compare(plaintext, hash);
  },

  async updateLastLogin(id) {
    return db(TABLE).where({ id }).update({ last_login_at: new Date() });
  },

  async listByOrg(organizationId) {
    return db(TABLE)
      .select('id', 'email', 'name', 'role', 'last_login_at', 'created_at')
      .where({ organization_id: organizationId })
      .orderBy('created_at', 'asc');
  },
};

export default User;
