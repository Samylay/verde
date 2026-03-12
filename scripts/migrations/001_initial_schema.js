/**
 * Initial schema for Vérde sustainability platform
 */
exports.up = function (knex) {
  return knex.schema
    // Organizations (tenants)
    .createTable('organizations', (t) => {
      t.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
      t.string('name').notNullable();
      t.string('slug').unique().notNullable();
      t.string('industry').notNullable();
      t.string('size_band').notNullable(); // 1-10, 11-50, 51-200, 201-500
      t.string('country', 2).notNullable();
      t.string('currency', 3).defaultTo('USD');
      t.string('plan').defaultTo('free'); // free, starter, growth, pro
      t.string('stripe_customer_id');
      t.string('stripe_subscription_id');
      t.jsonb('settings').defaultTo('{}');
      t.timestamp('trial_ends_at');
      t.timestamps(true, true);
    })

    // Users
    .createTable('users', (t) => {
      t.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
      t.uuid('organization_id').references('id').inTable('organizations').onDelete('CASCADE');
      t.string('email').unique().notNullable();
      t.string('password_hash').notNullable();
      t.string('name').notNullable();
      t.string('role').defaultTo('member'); // owner, admin, member, viewer
      t.string('avatar_url');
      t.boolean('email_verified').defaultTo(false);
      t.timestamp('last_login_at');
      t.timestamps(true, true);
    })

    // Emission categories (GHG Protocol scopes)
    .createTable('emission_categories', (t) => {
      t.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
      t.integer('scope').notNullable(); // 1, 2, 3
      t.string('category_name').notNullable();
      t.string('subcategory');
      t.string('ghg_protocol_ref');
      t.text('description');
      t.string('default_unit');
      t.float('default_emission_factor');
      t.string('emission_factor_source');
      t.timestamps(true, true);
    })

    // Emission entries (the core data)
    .createTable('emission_entries', (t) => {
      t.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
      t.uuid('organization_id').references('id').inTable('organizations').onDelete('CASCADE');
      t.uuid('category_id').references('id').inTable('emission_categories');
      t.uuid('created_by').references('id').inTable('users');
      t.date('period_start').notNullable();
      t.date('period_end').notNullable();
      t.float('activity_value').notNullable();
      t.string('activity_unit').notNullable();
      t.float('emission_factor').notNullable();
      t.string('emission_factor_source');
      t.float('co2e_kg').notNullable(); // calculated
      t.string('data_quality').defaultTo('estimated'); // measured, calculated, estimated
      t.text('notes');
      t.string('source_type'); // manual, csv_import, integration
      t.string('source_reference');
      t.jsonb('metadata').defaultTo('{}');
      t.boolean('verified').defaultTo(false);
      t.timestamps(true, true);
      t.index(['organization_id', 'period_start', 'period_end']);
    })

    // Sustainability goals / targets
    .createTable('goals', (t) => {
      t.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
      t.uuid('organization_id').references('id').inTable('organizations').onDelete('CASCADE');
      t.string('title').notNullable();
      t.text('description');
      t.string('target_type').notNullable(); // absolute_reduction, intensity_reduction, net_zero
      t.integer('scope'); // null = all scopes
      t.float('baseline_value'); // tCO2e
      t.integer('baseline_year');
      t.float('target_value');
      t.integer('target_year');
      t.string('status').defaultTo('active'); // active, achieved, missed, cancelled
      t.string('framework'); // SBTi, custom, Paris-aligned
      t.timestamps(true, true);
    })

    // Reports
    .createTable('reports', (t) => {
      t.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
      t.uuid('organization_id').references('id').inTable('organizations').onDelete('CASCADE');
      t.uuid('created_by').references('id').inTable('users');
      t.string('title').notNullable();
      t.string('report_type').notNullable(); // annual, quarterly, custom, csrd, gri
      t.integer('reporting_year');
      t.date('period_start');
      t.date('period_end');
      t.string('status').defaultTo('draft'); // draft, review, published
      t.string('framework'); // GRI, CSRD, CDP, custom
      t.jsonb('sections').defaultTo('[]');
      t.jsonb('metadata').defaultTo('{}');
      t.string('pdf_url');
      t.timestamp('published_at');
      t.timestamps(true, true);
    })

    // Action plans (reduction initiatives)
    .createTable('action_plans', (t) => {
      t.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
      t.uuid('organization_id').references('id').inTable('organizations').onDelete('CASCADE');
      t.uuid('goal_id').references('id').inTable('goals');
      t.string('title').notNullable();
      t.text('description');
      t.integer('scope');
      t.string('category');
      t.float('estimated_reduction_kg');
      t.float('estimated_cost');
      t.string('priority').defaultTo('medium'); // low, medium, high, critical
      t.string('status').defaultTo('proposed'); // proposed, approved, in_progress, completed
      t.date('start_date');
      t.date('target_date');
      t.date('completed_date');
      t.jsonb('milestones').defaultTo('[]');
      t.timestamps(true, true);
    })

    // Audit log
    .createTable('audit_log', (t) => {
      t.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
      t.uuid('organization_id').references('id').inTable('organizations').onDelete('CASCADE');
      t.uuid('user_id').references('id').inTable('users');
      t.string('action').notNullable();
      t.string('entity_type');
      t.uuid('entity_id');
      t.jsonb('changes').defaultTo('{}');
      t.string('ip_address');
      t.timestamp('created_at').defaultTo(knex.fn.now());
    })

    // Integrations config
    .createTable('integrations', (t) => {
      t.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
      t.uuid('organization_id').references('id').inTable('organizations').onDelete('CASCADE');
      t.string('provider').notNullable(); // xero, quickbooks, shopify, stripe
      t.string('status').defaultTo('pending'); // pending, active, error, disabled
      t.jsonb('config').defaultTo('{}');
      t.jsonb('credentials').defaultTo('{}'); // encrypted in practice
      t.timestamp('last_sync_at');
      t.string('last_sync_status');
      t.timestamps(true, true);
    });
};

exports.down = function (knex) {
  return knex.schema
    .dropTableIfExists('integrations')
    .dropTableIfExists('audit_log')
    .dropTableIfExists('action_plans')
    .dropTableIfExists('reports')
    .dropTableIfExists('goals')
    .dropTableIfExists('emission_entries')
    .dropTableIfExists('emission_categories')
    .dropTableIfExists('users')
    .dropTableIfExists('organizations');
};
