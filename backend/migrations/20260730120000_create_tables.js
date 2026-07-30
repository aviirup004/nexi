exports.up = function(knex) {
  return knex.schema
    .createTable('users', table => {
      table.increments('id').primary();
      table.string('name').notNullable();
      table.string('email').unique().notNullable();
      table.string('password_hash').notNullable();
      table.boolean('identity_verified').defaultTo(false);
      table.string('identity_document_type').nullable();
      table.string('identity_document_number').nullable();
      table.string('role').defaultTo('broker').notNullable(); // 'broker' or 'admin'
      table.timestamps(true, true);
    })
    .createTable('customers', table => {
      table.increments('id').primary();
      table.integer('broker_id').unsigned().notNullable()
        .references('id').inTable('users').onDelete('CASCADE');
      table.string('name').notNullable();
      table.string('email').notNullable();
      table.string('gstin').unique().notNullable();
      table.timestamps(true, true);
    });
};

exports.down = function(knex) {
  return knex.schema
    .dropTableIfExists('customers')
    .dropTableIfExists('users');
};
