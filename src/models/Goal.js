import { db } from '@/lib/db';

const TABLE = 'goals';

const Goal = {
  async create(data) {
    const [goal] = await db(TABLE).insert(data).returning('*');
    return goal;
  },

  async findById(id, organizationId) {
    return db(TABLE).where({ id, organization_id: organizationId }).first();
  },

  async update(id, organizationId, data) {
    const [goal] = await db(TABLE)
      .where({ id, organization_id: organizationId })
      .update({ ...data, updated_at: new Date() })
      .returning('*');
    return goal;
  },

  async listByOrg(organizationId) {
    return db(TABLE)
      .where({ organization_id: organizationId })
      .orderBy('target_year', 'asc');
  },

  /**
   * Calculate progress toward a goal based on current emissions
   */
  async calculateProgress(goalId, organizationId) {
    const goal = await this.findById(goalId, organizationId);
    if (!goal) return null;

    const currentYear = new Date().getFullYear();
    const EmissionEntry = (await import('./EmissionEntry.js')).default;

    const currentEmissions = await EmissionEntry.aggregateByScope(
      organizationId,
      `${currentYear}-01-01`,
      `${currentYear}-12-31`
    );

    const totalCurrent = currentEmissions.reduce((sum, s) => sum + parseFloat(s.total_co2e_kg || 0), 0);
    const totalCurrentTonnes = totalCurrent / 1000;

    const reduction = goal.baseline_value - totalCurrentTonnes;
    const targetReduction = goal.baseline_value - goal.target_value;
    const progressPct = targetReduction > 0 ? Math.min((reduction / targetReduction) * 100, 100) : 0;

    return {
      goal,
      currentEmissionsTco2e: totalCurrentTonnes,
      reductionAchievedTco2e: reduction,
      targetReductionTco2e: targetReduction,
      progressPercent: Math.round(progressPct * 10) / 10,
      onTrack: progressPct >= ((currentYear - goal.baseline_year) / (goal.target_year - goal.baseline_year)) * 100,
    };
  },
};

export default Goal;
