const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  const hash = await bcrypt.hash('admin123', 10);
  
  const existingAdmin = await prisma.users.findUnique({
    where: { username: 'admin' }
  });

  if (!existingAdmin) {
    const admin = await prisma.users.create({
      data: {
        username: 'admin',
        password_hash: hash,
        role: 'admin',
        is_active: true
      }
    });
    console.log('Seeded admin user:', admin.username);
  } else {
    console.log('Admin user already exists.');
  }
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
