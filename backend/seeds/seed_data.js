const bcrypt = require('bcryptjs');

exports.seed = async function(knex) {
  // Deletes ALL existing entries
  await knex('customers').del();
  await knex('users').del();

  const adminHash = bcrypt.hashSync('admin123', 10);
  const brokerHash = bcrypt.hashSync('broker123', 10);

  // Insert Users
  const [adminId] = await knex('users').insert({
    name: 'System Admin',
    email: 'admin@nexi.com',
    password_hash: adminHash,
    identity_verified: true,
    identity_document_type: 'License',
    identity_document_number: 'CB-ADMIN-999',
    role: 'admin'
  }).returning('id');

  const [brokerId] = await knex('users').insert({
    name: 'Rahul Sharma',
    email: 'broker@nexi.com',
    password_hash: brokerHash,
    identity_verified: true,
    identity_document_type: 'Broker License',
    identity_document_number: 'CB-WEST-4521',
    role: 'broker'
  }).returning('id');

  // If using sqlite3 without .returning('id'), we need to retrieve the IDs manually if they are objects
  const finalAdminId = typeof adminId === 'object' ? adminId.id : adminId;
  const finalBrokerId = typeof brokerId === 'object' ? brokerId.id : brokerId;

  // Resolve IDs if they are undefined or 0 (sqlite standard returns last inserted rowid)
  const broker = await knex('users').where({ email: 'broker@nexi.com' }).first();
  const actualBrokerId = broker ? broker.id : finalBrokerId;

  // Insert Customers for the broker
  await knex('customers').insert([
    {
      broker_id: actualBrokerId,
      name: 'Tata Motors Ltd',
      email: 'logistics@tatamotors.com',
      gstin: '27AACCT4843D1ZP'
    },
    {
      broker_id: actualBrokerId,
      name: 'Reliance Industries',
      email: 'import.export@ril.com',
      gstin: '24AAACR1234D1ZP'
    },
    {
      broker_id: actualBrokerId,
      name: 'Infosys Limited',
      email: 'customs-compliance@infosys.com',
      gstin: '29AAACI4567D1ZP'
    }
  ]);
};
