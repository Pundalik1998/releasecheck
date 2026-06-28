require('dotenv').config();
const { pool } = require('./db');
const { RELEASE_STEPS } = require('./constants');

const seedData = [
  {
    name: 'Version 1.0.1',
    date: '2022-09-20',
    additionalInfo: '',
    completedSteps: Array(RELEASE_STEPS.length).fill(true),
  },
  {
    name: 'Version 1.0.2',
    date: '2022-09-28',
    additionalInfo: '',
    completedSteps: Array(RELEASE_STEPS.length).fill(true),
  },
  {
    name: 'Version 1.1.0',
    date: '2022-10-10',
    additionalInfo: 'Waiting for final QA sign-off.',
    completedSteps: [true, true, true, true, false, false, false],
  },
  {
    name: 'Version 2 (beta)',
    date: '2022-11-01',
    additionalInfo: 'Beta release for early adopters.',
    completedSteps: Array(RELEASE_STEPS.length).fill(false),
  },
];

async function seed() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS releases (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      date DATE NOT NULL,
      additional_info TEXT DEFAULT '',
      completed_steps JSONB NOT NULL DEFAULT '[]',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  const existing = await pool.query('SELECT COUNT(*)::int AS count FROM releases');
  if (existing.rows[0].count > 0) {
    console.log('Database already has releases. Skipping seed.');
    await pool.end();
    return;
  }

  for (const release of seedData) {
    await pool.query(
      `INSERT INTO releases (name, date, additional_info, completed_steps)
       VALUES ($1, $2, $3, $4)`,
      [
        release.name,
        release.date,
        release.additionalInfo,
        JSON.stringify(release.completedSteps),
      ]
    );
  }

  console.log(`Seeded ${seedData.length} releases.`);
  await pool.end();
}

seed().catch(async (error) => {
  console.error('Seed failed:', error);
  await pool.end();
  process.exit(1);
});
