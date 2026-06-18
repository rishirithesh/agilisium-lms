import 'dotenv/config';
import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting database seeding...');

  // Create users
  const adminEmail = 'admin@agilisium.com';
  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: 'Overall Administrator',
      passwordHash: await bcrypt.hash('AgilisiumAdmin2026!', 12),
      role: 'OVERALL_ADMIN',
    },
  });

  console.log('✓ Admin user created:', admin.email);

  // Create course admin
  const courseAdminEmail = 'course.admin@agilisium.com';
  const courseAdmin = await prisma.user.upsert({
    where: { email: courseAdminEmail },
    update: {},
    create: {
      email: courseAdminEmail,
      name: 'Course Administrator',
      passwordHash: await bcrypt.hash('CourseAdmin2026!', 12),
      role: 'COURSE_ADMIN',
    },
  });

  console.log('✓ Course admin created:', courseAdmin.email);

  // Create session host
  const hostEmail = 'host@agilisium.com';
  const host = await prisma.user.upsert({
    where: { email: hostEmail },
    update: {},
    create: {
      email: hostEmail,
      name: 'Session Host',
      passwordHash: await bcrypt.hash('Host2026!', 12),
      role: 'SESSION_HOST',
    },
  });

  console.log('✓ Session host created:', host.email);

  // Create sample course
  const course = await prisma.course.create({
    data: {
      name: 'RE Sales Enablement Training Programme',
      description: 'Learn the basics of effective sales enablement training delivery and best practices.',
      passwordCode: 'INTRO123',
      thumbnailUrl: 'https://via.placeholder.com/400x300?text=Course+Thumbnail',
      startDate: new Date('2024-01-01'),
      endDate: new Date('2024-12-31'),
    },
  });

  console.log('✓ Sample course created:', course.name);

  // Assign course admin to course
  await (prisma as any).courseAdmin.create({
    data: {
      courseId: course.id,
      userId: courseAdmin.id,
    },
  });

  console.log('✓ Course admin assigned to course');

  // Create sessions directly under course
  const session1 = await (prisma as any).session.create({
    data: {
      courseId: course.id,
      hostId: host.id,
      title: 'Session 1: Getting Started',
      description: 'Learn the basics and get up to speed quickly',
      date: new Date('2024-02-01T10:00:00'),
    },
  });

  const session2 = await (prisma as any).session.create({
    data: {
      courseId: course.id,
      hostId: host.id,
      title: 'Session 2: Core Concepts',
      description: 'Understand core concepts and principles',
      date: new Date('2024-02-08T10:00:00'),
    },
  });

  console.log('✓ Sessions created:', session1.title, session2.title);

  // Create final assessment
  const finalAssessment = await prisma.finalAssessment.create({
    data: {
      courseId: course.id,
      title: 'Final Exam',
      type: 'MIXED',
      passingPercentage: 70,
      attemptsAllowed: 3,
      timeLimit: 120,
      totalMarks: 100,
      randomize: true,
      mcqQuestions: {
        createMany: {
          data: [
            {
              question: 'What is the primary goal of corporate training?',
              options: [
                'Employee skill development',
                'Cost reduction',
                'Increasing workload',
                'None of the above',
              ],
              correctIndex: 0,
              marks: 10,
            },
            {
              question: 'Which method is most effective for knowledge retention?',
              options: [
                'Passive reading',
                'Active participation and practice',
                'Watching videos',
                'All equally effective',
              ],
              correctIndex: 1,
              marks: 10,
            },
          ],
        },
      },
      descriptiveQuestions: {
        createMany: {
          data: [
            {
              question: 'Explain the importance of continuous learning in a corporate environment.',
              expectedAnswer:
                'Continuous learning helps employees stay updated with industry trends, improves productivity, and increases competitiveness.',
              marks: 20,
            },
          ],
        },
      },
    },
  });

  console.log('✓ Final assessment created:', finalAssessment.title);

  // Create sample students
  const students = [];
  for (let i = 1; i <= 5; i++) {
    const email = `student${i}@agilisium.com`;
    const student = await prisma.user.upsert({
      where: { email },
      update: {},
      create: {
        email,
        name: `Student ${i}`,
        passwordHash: await bcrypt.hash('Student2026!', 12),
        role: 'STUDENT',
      },
    });
    students.push(student);
  }

  console.log(`✓ ${students.length} sample students created`);

  // Enroll students in course
  for (const student of students) {
    await prisma.courseEnrollment.create({
      data: {
        courseId: course.id,
        studentId: student.id,
      },
    });

    await prisma.courseCompletion.create({
      data: {
        courseId: course.id,
        studentId: student.id,
        status: 'IN_PROGRESS',
      },
    });

    const studentProgress = await prisma.studentProgress.create({
      data: {
        courseId: course.id,
        studentId: student.id,
        sessionProgressPercent: 0,
        videoWatchPercent: 0,
        assignmentScorePercent: 0,
        assessmentScorePercent: 0,
      },
    });

    const courseSessions = await (prisma as any).session.findMany({ where: { courseId: course.id }, select: { id: true } });
    if (courseSessions.length > 0) {
      await (prisma as any).studentSessionProgress.createMany({
        data: courseSessions.map((session: any) => ({
          sessionId: session.id,
          studentId: student.id,
          watchedSeconds: 0,
          watchPercent: 0,
          assignmentPercent: 0,
          assessmentPercent: 0,
          isCompleted: false,
        })),
        skipDuplicates: true,
      });
    }
  }

  console.log('✓ Students enrolled in course');

  console.log('\n✅ Database seeding completed successfully!');
  console.log('\nDefault Accounts:');
  console.log('- Admin: admin@agilisium.com / AgilisiumAdmin2026!');
  console.log('- Course Admin: course.admin@agilisium.com / CourseAdmin2026!');
  console.log('- Session Host: host@agilisium.com / Host2026!');
  console.log('- Students: student1-5@agilisium.com / Student2026!');
  console.log('\nCourse Enrollment:');
  console.log('- Password Code: INTRO123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });