const { db } = require('../config/database');

const TABLE = 'reports';

const Report = {
  async create(data) {
    const [report] = await db(TABLE).insert(data).returning('*');
    return report;
  },

  async findById(id, organizationId) {
    return db(TABLE).where({ id, organization_id: organizationId }).first();
  },

  async update(id, organizationId, data) {
    const [report] = await db(TABLE)
      .where({ id, organization_id: organizationId })
      .update({ ...data, updated_at: new Date() })
      .returning('*');
    return report;
  },

  async publish(id, organizationId) {
    return this.update(id, organizationId, {
      status: 'published',
      published_at: new Date(),
    });
  },

  async listByOrg(organizationId, { status, type, page = 1, limit = 20 } = {}) {
    let query = db(TABLE).where({ organization_id: organizationId });
    if (status) query = query.where({ status });
    if (type) query = query.where({ report_type: type });

    const total = await query.clone().count('id as count').first();
    const reports = await query
      .orderBy('created_at', 'desc')
      .limit(limit)
      .offset((page - 1) * limit);

    return { reports, total: parseInt(total.count, 10), page, limit };
  },

  async delete(id, organizationId) {
    return db(TABLE).where({ id, organization_id: organizationId }).delete();
  },
};

module.exports = Report;
