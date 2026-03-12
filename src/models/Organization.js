const { db } = require('../config/database');

const TABLE = 'organizations';

const Organization = {
  async create(data) {
    const [org] = await db(TABLE).insert(data).returning('*');
    return org;
  },

  async findById(id) {
    return db(TABLE).where({ id }).first();
  },

  async findBySlug(slug) {
    return db(TABLE).where({ slug }).first();
  },

  async update(id, data) {
    const [org] = await db(TABLE).where({ id }).update({ ...data, updated_at: new Date() }).returning('*');
    return org;
  },

  async updatePlan(id, plan, stripeData = {}) {
    return this.update(id, { plan, ...stripeData });
  },

  async getUsageStats(id) {
    const [emissions] = await db('emission_entries')
      .where({ organization_id: id })
      .count('id as count');
    const [reports] = await db('reports')
      .where({ organization_id: id })
      .count('id as count');
    const [users] = await db('users')
      .where({ organization_id: id })
      .count('id as count');

    return {
      emissionEntries: parseInt(emissions.count, 10),
      reports: parseInt(reports.count, 10),
      users: parseInt(users.count, 10),
    };
  },
};

module.exports = Organization;
