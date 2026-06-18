require('dotenv').config();
const { prisma } = require('./lib/prisma');

(async () => {
  try {
    const student = await prisma.user.upsert({
      where: { email: 'test-student@example.com' },
      update: {},
      create: {
        email: 'test-student@example.com',
        name: 'Test Student',
        passwordHash: 'testhash',
        role: 'STUDENT',
      },
    });

    let course = await prisma.course.findFirst({
      where: { name: 'Test Certificate Course' },
    });

    if (!course) {
      course = await prisma.course.create({
        data: {
          name: 'Test Certificate Course',
          description: 'A course created to verify certificate generation.',
          thumbnailUrl: 'https://example.com/thumbnail.png',
          startDate: new Date(),
          endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          passwordCode: 'test-course-code',
        },
      });
    }

    const finalAssessment = await prisma.finalAssessment.upsert({
      where: { courseId: course.id },
      update: {
        title: 'Final Assessment',
        passingPercentage: 50,
        attemptsAllowed: 1,
        timeLimit: 60,
        totalMarks: 100,
        randomize: false,
      },
      create: {
        courseId: course.id,
        title: 'Final Assessment',
        type: 'MIXED',
        passingPercentage: 50,
        attemptsAllowed: 1,
        timeLimit: 60,
        totalMarks: 100,
        randomize: false,
      },
    });

    const existing = await prisma.finalAssessmentSubmission.findFirst({
      where: {
        finalAssessmentId: finalAssessment.id,
        studentId: student.id,
      },
    });

    if (!existing) {
      const submission = await prisma.finalAssessmentSubmission.create({
        data: {
          finalAssessmentId: finalAssessment.id,
          studentId: student.id,
          answers: {},
          score: 90,
          isPassed: true,
          status: 'EVALUATED',
          attemptNumber: 1,
          evaluatedAt: new Date(),
        },
      });
      console.log('Created submission:', submission.id);
    } else {
      console.log('Existing eligible submission found:', existing.id);
    }
  } catch (error) {
    console.error(error);
    process.exit(1);
  } finally {
    process.exit(0);
  }
})();
