import db from './db';
import { job } from './schema';
import data from '../assets/mock-data.json';

async function main() {
  const clerkId = 'user_2YUzzcKWreSkmxQlN12KSqd1r0G';

  console.log('Seeding database...');

  const jobs = data.map(jobData => ({
    ...jobData,
    clerkId,
    createdAt: new Date(jobData.createdAt)
  }));

  for (const jobData of jobs) {
    await db.insert(job).values(jobData);
  }

  console.log(`Successfully seeded ${jobs.length} jobs`);
}

main()
  .then(() => {
    console.log('Seeding completed');
    process.exit(0);
  })
  .catch(error => {
    console.error('Error seeding database:', error);
    process.exit(1);
  });
