const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  const deptIT = await prisma.departments.findUnique({ where: { code: 'IT' } });
  const deptCS = await prisma.departments.findUnique({ where: { code: 'CS' } });

  if (deptIT) {
    await prisma.courses.upsert({
      where: { course_code: 'SE101' },
      update: {},
      create: {
        department_id: deptIT.department_id,
        course_code: 'SE101',
        course_name_th: 'วิศวกรรมซอฟต์แวร์เบื้องต้น',
        course_name_en: 'Introduction to Software Engineering',
        credit: 3.0,
        lecture_hour: 2,
        lab_hour: 2,
        description: 'พื้นฐานการออกแบบและพัฒนาซอฟต์แวร์'
      }
    });

    await prisma.courses.upsert({
      where: { course_code: 'IT101' },
      update: {},
      create: {
        department_id: deptIT.department_id,
        course_code: 'IT101',
        course_name_th: 'เทคโนโลยีสารสนเทศเบื้องต้น',
        course_name_en: 'Introduction to Information Technology',
        credit: 3.0,
        lecture_hour: 3,
        lab_hour: 0,
        description: 'พื้นฐานระบบเทคโนโลยีสารสนเทศ'
      }
    });
  }

  if (deptCS) {
    await prisma.courses.upsert({
      where: { course_code: 'CS101' },
      update: {},
      create: {
        department_id: deptCS.department_id,
        course_code: 'CS101',
        course_name_th: 'การเขียนโปรแกรมคอมพิวเตอร์ 1',
        course_name_en: 'Computer Programming I',
        credit: 3.0,
        lecture_hour: 2,
        lab_hour: 2,
        description: 'การเขียนโปรแกรมพื้นฐาน'
      }
    });
  }

  console.log('Seeded courses.');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
