const { db } = require('../config/database');

const TABLE = 'emission_entries';

const EmissionEntry = {
  async create(data) {
    // Auto-calculate CO2e if not provided
    if (!data.co2e_kg && data.activity_value && data.emission_factor) {
      data.co2e_kg = data.activity_value * data.emission_factor;
    }
    const [entry] = await db(TABLE).insert(data).returning('*');
    return entry;
  },

  async bulkCreate(entries) {
    const prepared = entries.map((e) => ({
      ...e,
      co2e_kg: e.co2e_kg || e.activity_value * e.emission_factor,
    }));
    return db(TABLE).insert(prepared).returning('*');
  },

  async findById(id, organizationId) {
    return db(TABLE).where({ id, organization_id: organizationId }).first();
  },

  async update(id, organizationId, data) {
    if (data.activity_value && data.emission_factor) {
      data.co2e_kg = data.activity_value * data.emission_factor;
    }
    const [entry] = await db(TABLE)
      .where({ id, organization_id: organizationId })
      .update({ ...data, updated_at: new Date() })
      .returning('*');
    return entry;
  },

  async delete(id, organizationId) {
    return db(TABLE).where({ id, organization_id: organizationId }).delete();
  },

  async listByOrg(organizationId, { scope, startDate, endDate, category, page = 1, limit = 50 } = {}) {
    let query = db(TABLE)
      .leftJoin('emission_categories', 'emission_entries.category_id', 'emission_categories.id')
      .where('emission_entries.organization_id', organizationId)
      .select(
        'emission_entries.*',
        'emission_categories.scope',
        'emission_categories.category_name',
        'emission_categories.subcategory'
      );

    if (scope) query = query.where('emission_categories.scope', scope);
    if (startDate) query = query.where('emission_entries.period_start', '>=', startDate);
    if (endDate) query = query.where('emission_entries.period_end', '<=', endDate);
    if (category) query = query.where('emission_entries.category_id', category);

    const total = await query.clone().count('emission_entries.id as count').first();

    const entries = await query
      .orderBy('emission_entries.period_start', 'desc')
      .limit(limit)
      .offset((page - 1) * limit);

    return { entries, total: parseInt(total.count, 10), page, limit };
  },

  /**
   * Aggregate emissions by scope for a given period
   */
  async aggregateByScope(organizationId, startDate, endDate) {
    return db(TABLE)
      .leftJoin('emission_categories', 'emission_entries.category_id', 'emission_categories.id')
      .where('emission_entries.organization_id', organizationId)
      .where('emission_entries.period_start', '>=', startDate)
      .where('emission_entries.period_end', '<=', endDate)
      .groupBy('emission_categories.scope')
      .select('emission_categories.scope')
      .sum('emission_entries.co2e_kg as total_co2e_kg')
      .count('emission_entries.id as entry_count');
  },

  /**
   * Monthly trend data
   */
  async monthlyTrend(organizationId, year) {
    const startDate = `${year}-01-01`;
    const endDate = `${year}-12-31`;

    return db(TABLE)
      .where({ organization_id: organizationId })
      .where('period_start', '>=', startDate)
      .where('period_end', '<=', endDate)
      .select(db.raw("DATE_TRUNC('month', period_start) as month"))
      .sum('co2e_kg as total_co2e_kg')
      .count('id as entry_count')
      .groupByRaw("DATE_TRUNC('month', period_start)")
      .orderBy('month');
  },

  /**
   * Category breakdown for reports
   */
  async categoryBreakdown(organizationId, startDate, endDate) {
    return db(TABLE)
      .leftJoin('emission_categories', 'emission_entries.category_id', 'emission_categories.id')
      .where('emission_entries.organization_id', organizationId)
      .where('emission_entries.period_start', '>=', startDate)
      .where('emission_entries.period_end', '<=', endDate)
      .groupBy('emission_categories.id', 'emission_categories.scope', 'emission_categories.category_name')
      .select(
        'emission_categories.scope',
        'emission_categories.category_name'
      )
      .sum('emission_entries.co2e_kg as total_co2e_kg')
      .count('emission_entries.id as entry_count')
      .orderBy('total_co2e_kg', 'desc');
  },
};

module.exports = EmissionEntry;
