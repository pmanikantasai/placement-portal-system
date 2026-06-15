/**
 * Seed script — populates Postgres with demo users + profiles.
 * Run: npm run seed
 */
import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User, UserRole } from '../database/entities/user.entity';
import { Profile, TagConfidence } from '../database/entities/profile.entity';

const AppDataSource = new DataSource({
  type: 'sqlite',
  database: 'db.sqlite',
  entities: [User, Profile],
  synchronize: true,
});

const STUDENTS = [
  {
    name: 'Aisha Sharma',
    email: 'aisha@student.com',
    branch: 'Computer Science',
    graduationYear: 2025,
    cgpa: '8.9',
    phone: '9876543210',
    tags: ['python', 'react', 'postgresql', 'docker', 'machine learning'],
    confidence: TagConfidence.HIGH,
  },
  {
    name: 'Rohan Mehta',
    email: 'rohan@student.com',
    branch: 'Electronics & Communication',
    graduationYear: 2025,
    cgpa: '7.8',
    phone: '9876543211',
    tags: ['c++', 'nodejs', 'mongodb', 'aws', 'linux'],
    confidence: TagConfidence.MED,
  },
  {
    name: 'Priya Nair',
    email: 'priya@student.com',
    branch: 'Information Technology',
    graduationYear: 2026,
    cgpa: '9.2',
    phone: '9876543212',
    tags: ['typescript', 'nextjs', 'postgresql', 'redis', 'graphql', 'docker'],
    confidence: TagConfidence.HIGH,
  },
  {
    name: 'Karan Patel',
    email: 'karan@student.com',
    branch: 'Mechanical Engineering',
    graduationYear: 2025,
    cgpa: '6.9',
    phone: '9876543213',
    tags: ['python', 'matlab', 'tensorflow'],
    confidence: TagConfidence.LOW,
  },
  {
    name: 'Sneha Gupta',
    email: 'sneha@student.com',
    branch: 'Computer Science',
    graduationYear: 2024,
    cgpa: '8.4',
    phone: '9876543214',
    tags: ['kotlin', 'android', 'jetpack compose', 'firebase', 'rest'],
    confidence: TagConfidence.HIGH,
  },
];

async function seed() {
  await AppDataSource.initialize();
  console.log('✅  DB connected');

  const userRepo    = AppDataSource.getRepository(User);
  const profileRepo = AppDataSource.getRepository(Profile);

  const hash = await bcrypt.hash('password123', 10);

  // Officer account
  const officerExists = await userRepo.findOne({ where: { email: 'officer@portal.com' } });
  if (!officerExists) {
    await userRepo.save(
      userRepo.create({ name: 'Officer Admin', email: 'officer@portal.com', passwordHash: hash, role: UserRole.OFFICER }),
    );
    console.log('👤  Officer created  →  officer@portal.com / password123');
  }

  // Students
  for (const s of STUDENTS) {
    let user = await userRepo.findOne({ where: { email: s.email }, relations: ['profile'] });
    if (!user) {
      user = await userRepo.save(
        userRepo.create({ name: s.name, email: s.email, passwordHash: hash, role: UserRole.STUDENT }),
      );
    }

    if (!user.profile) {
      const profile = profileRepo.create({
        user,
        branch: s.branch,
        graduationYear: s.graduationYear,
        cgpa: s.cgpa,
        phone: s.phone,
        resumeText: `${s.name} — resume with skills: ${s.tags.join(', ')}`,
        skillTags: s.tags,
        tagConfidence: s.confidence,
        completionPct: 100,
      });
      await profileRepo.save(profile);
      console.log(`👤  Student created  →  ${s.email} / password123`);
    }
  }

  console.log('\n🎉  Seeding complete!\n');
  await AppDataSource.destroy();
}

seed().catch((e) => { console.error(e); process.exit(1); });
