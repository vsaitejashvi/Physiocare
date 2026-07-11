const { PrismaClient } = require('../lib/generated/prisma')
const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3')
const bcrypt = require('bcryptjs')

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL || 'file:./dev.db' })
const prisma = new PrismaClient({ adapter })

// Premium physician avatar stock images from Unsplash
const AVATARS = [
  'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1594824813573-246434e33963?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1591604021695-0c69b7c05981?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1614608682850-e0d6ed316d47?auto=format&fit=crop&w=300&q=80',
];

const PHYSIO_LIST = [
  {
    name: 'Dr. Rajesh Kumar',
    photo_url: AVATARS[4],
    credentials: 'B.P.T, M.P.T (Sports Medicine)',
    specialty_bio: 'Expert in sports injuries, athletic taping, ligament tear rehabilitation, and speed recovery.',
  },
  {
    name: 'Dr. Sarah D\'Souza',
    photo_url: AVATARS[1],
    credentials: 'M.P.T (Neurology), M.I.A.P',
    specialty_bio: 'Specializes in stroke recovery, Parkinson’s rehabilitation, spinal cord injuries, and motor retraining.',
  },
  {
    name: 'Dr. Amit Patel',
    photo_url: AVATARS[2],
    credentials: 'B.P.T, Cert. Manual Therapist',
    specialty_bio: 'Focuses on spine mobilization, dry needling, postural correction, and chronic lower back disorders.',
  },
  {
    name: 'Dr. Priya Sharma',
    photo_url: AVATARS[3],
    credentials: 'B.P.T, M.P.T (Pediatrics)',
    specialty_bio: 'Dedicated to developmental delays, cerebral palsy care, and pediatric orthopedic conditioning.',
  },
  {
    name: 'Dr. John Miller',
    photo_url: AVATARS[0],
    credentials: 'B.P.T, M.P.T (Cardiopulmonary)',
    specialty_bio: 'Specialist in post-CABG recovery, COPD breathing exercises, and endurance building.',
  },
  {
    name: 'Dr. Ananya Sen',
    photo_url: AVATARS[1],
    credentials: 'B.P.T, Geriatric Care Specialist',
    specialty_bio: 'Expert in balance training, fall prevention protocols, osteoporosis, and arthritic joint mobility.',
  },
  {
    name: 'Dr. Vikram Singh',
    photo_url: AVATARS[4],
    credentials: 'M.P.T (Musculoskeletal), M.I.A.P',
    specialty_bio: 'Specializes in spine biomechanics, sciatica management, and advanced joint manipulation.',
  },
  {
    name: 'Dr. Kavita Nair',
    photo_url: AVATARS[3],
    credentials: 'B.P.T, Pelvic Floor Rehab Specialist',
    specialty_bio: 'Focuses on pre/post-natal fitness, pelvic floor dysfunction, and women’s wellness.',
  },
  {
    name: 'Dr. David Taylor',
    photo_url: AVATARS[2],
    credentials: 'B.P.T, Certified Chiropractor',
    specialty_bio: 'Advanced pain relief techniques including spinal adjustments, myofascial release, and IASTM.',
  },
  {
    name: 'Dr. Neha Gupta',
    photo_url: AVATARS[1],
    credentials: 'B.P.T, Vestibular Specialist',
    specialty_bio: 'Specializes in vertigo management, balance retraining, and inner ear balance disorders.',
  },
  {
    name: 'Dr. Rahul Verma',
    photo_url: AVATARS[5],
    credentials: 'B.P.T, M.P.T (Orthopedics)',
    specialty_bio: 'Specialist in frozen shoulder, knee osteoarthritis, and joint replacement post-care.',
  },
  {
    name: 'Dr. Lisa Wong',
    photo_url: AVATARS[3],
    credentials: 'B.P.T, Ergonomics Consultant',
    specialty_bio: 'Treats repetitive strain injuries (RSI), neck strains, and office workspace postural disorders.',
  },
  {
    name: 'Dr. Sanjay Dutt',
    photo_url: AVATARS[4],
    credentials: 'B.P.T, Post-Surgical Specialist',
    specialty_bio: 'Rehabilitation after arthroscopy, fractures, tendon repairs, and joint reconstructions.',
  }
];

async function main() {
  const passwordHash = await bcrypt.hash('password123', 10)
  
  // 1. Super Admin
  const superAdmin = await prisma.user.upsert({
    where: { email: 'superadmin@gcuclinic.com' },
    update: { role: 'super_admin', name: 'GCU Clinic Owner' },
    create: {
      email: 'superadmin@gcuclinic.com',
      name: 'GCU Clinic Owner',
      passwordHash,
      role: 'super_admin',
    },
  });

  // 2. Admin (Clinic Manager)
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@gcuclinic.com' },
    update: { role: 'reception_admin', name: 'GCU Clinic Manager' },
    create: {
      email: 'admin@gcuclinic.com',
      name: 'GCU Clinic Manager',
      passwordHash,
      role: 'reception_admin',
    },
  });

  // 3. Physio Shared Account
  const physioUser = await prisma.user.upsert({
    where: { email: 'physio@gcuclinic.com' },
    update: { role: 'physio', name: 'GCU Clinic Therapist' },
    create: {
      email: 'physio@gcuclinic.com',
      name: 'GCU Clinic Therapist',
      passwordHash,
      role: 'physio',
    },
  });

  console.log('Seeded Users:', { superAdmin: superAdmin.email, adminUser: adminUser.email, physioUser: physioUser.email });

  // 4. Seed the 13 Physiotherapists
  console.log('Seeding 13 Physiotherapists into Directory...');
  for (const physio of PHYSIO_LIST) {
    await prisma.physiotherapist.upsert({
      where: { id: physio.name.replace(/\s+/g, '-').toLowerCase() }, // Predictable CUIDs
      update: {
        photo_url: physio.photo_url,
        credentials: physio.credentials,
        specialty_bio: physio.specialty_bio,
        isActive: true,
      },
      create: {
        id: physio.name.replace(/\s+/g, '-').toLowerCase(),
        name: physio.name,
        photo_url: physio.photo_url,
        credentials: physio.credentials,
        specialty_bio: physio.specialty_bio,
        isActive: true,
      },
    });
  }
  console.log('Finished Seeding Directory.');
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
