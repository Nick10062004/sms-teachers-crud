const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  // Check if there are any departments
  const defaultDept = await prisma.departments.upsert({
    where: { code: 'IT' },
    update: {},
    create: {
      code: 'IT',
      name_th: 'เทคโนโลยีสารสนเทศ',
      name_en: 'Information Technology'
    }
  });

  const defaultDept2 = await prisma.departments.upsert({
    where: { code: 'CS' },
    update: {},
    create: {
      code: 'CS',
      name_th: 'วิทยาการคอมพิวเตอร์',
      name_en: 'Computer Science'
    }
  });

  // Check if there are any programs
  await prisma.programs.upsert({
    where: { code: 'IT-BS' },
    update: {},
    create: {
      department_id: defaultDept.department_id,
      code: 'IT-BS',
      name_th: 'เทคโนโลยีสารสนเทศ (ป.ตรี)',
      level: 'Bachelor'
    }
  });

  await prisma.programs.upsert({
    where: { code: 'CS-BS' },
    update: {},
    create: {
      department_id: defaultDept2.department_id,
      code: 'CS-BS',
      name_th: 'วิทยาการคอมพิวเตอร์ (ป.ตรี)',
      level: 'Bachelor'
    }
  });

  await prisma.programs.upsert({
    where: { code: 'SE-BS' },
    update: {},
    create: {
      department_id: defaultDept.department_id,
      code: 'SE-BS',
      name_th: 'วิศวกรรมซอฟต์แวร์ (ป.ตรี)',
      level: 'Bachelor'
    }
  });

  console.log('Seeded departments and programs.');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
