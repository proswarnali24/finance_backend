const connectDatabase = require('../config/db');
const User = require('../models/User');
const FinancialRecord = require('../models/FinancialRecord');
const { ROLES, USER_STATUSES, RECORD_TYPES } = require('../utils/constants');

const seed = async () => {
  await connectDatabase();

  await Promise.all([User.deleteMany({}), FinancialRecord.deleteMany({})]);

  const [admin, analyst, viewer] = await User.create([
    {
      name: 'Admin User',
      email: 'admin@finance.local',
      password: 'Admin@123',
      role: ROLES.ADMIN,
      status: USER_STATUSES.ACTIVE,
    },
    {
      name: 'Analyst User',
      email: 'analyst@finance.local',
      password: 'Analyst@123',
      role: ROLES.ANALYST,
      status: USER_STATUSES.ACTIVE,
    },
    {
      name: 'Viewer User',
      email: 'viewer@finance.local',
      password: 'Viewer@123',
      role: ROLES.VIEWER,
      status: USER_STATUSES.ACTIVE,
    },
  ]);

  await FinancialRecord.create([
    {
      amount: 6000,
      type: RECORD_TYPES.INCOME,
      category: 'Salary',
      date: new Date('2026-03-01'),
      notes: 'Monthly salary credited',
      createdBy: admin._id,
      updatedBy: admin._id,
    },
    {
      amount: 950,
      type: RECORD_TYPES.EXPENSE,
      category: 'Rent',
      date: new Date('2026-03-03'),
      notes: 'Apartment rent payment',
      createdBy: admin._id,
      updatedBy: admin._id,
    },
    {
      amount: 420,
      type: RECORD_TYPES.EXPENSE,
      category: 'Groceries',
      date: new Date('2026-03-05'),
      notes: 'Weekly grocery shopping',
      createdBy: admin._id,
      updatedBy: admin._id,
    },
    {
      amount: 1200,
      type: RECORD_TYPES.INCOME,
      category: 'Freelance',
      date: new Date('2026-03-10'),
      notes: 'Design consulting payout',
      createdBy: analyst._id,
      updatedBy: analyst._id,
    },
    {
      amount: 275,
      type: RECORD_TYPES.EXPENSE,
      category: 'Transport',
      date: new Date('2026-03-15'),
      notes: 'Monthly travel costs',
      createdBy: analyst._id,
      updatedBy: analyst._id,
    },
  ]);

  console.log('Seed completed.');
  console.log('Admin:', admin.email, 'Admin@123');
  console.log('Analyst:', analyst.email, 'Analyst@123');
  console.log('Viewer:', viewer.email, 'Viewer@123');

  process.exit(0);
};

seed().catch((error) => {
  console.error('Seed failed:', error);
  process.exit(1);
});
