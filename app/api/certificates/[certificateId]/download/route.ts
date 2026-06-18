import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { NextResponse } from 'next/server';
import { generateCertificatePDF } from '@/lib/certificate';

interface RouteParams {
  params: {
    certificateId: string;
  };
}

export async function GET(req: Request, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const certificate = await db.certificate.findUnique({
      where: { id: params.certificateId },
      include: {
        student: true,
        course: true,
      },
    });

    if (!certificate) {
      return NextResponse.json({ success: false, error: 'Certificate not found' }, { status: 404 });
    }

    // Check access
    if ((session.user as any).role === 'STUDENT' && certificate.studentId !== session.user.id) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    if (certificate.revokedAt) {
      return NextResponse.json({ success: false, error: 'Certificate has been revoked' }, { status: 410 });
    }

    const certificateData = {
      studentName: certificate.student.name,
      studentEmail: certificate.student.email,
      courseName: certificate.course.name,
      courseId: certificate.course.id,
      completionDate: certificate.issuedAt,
      certificateId: certificate.uniqueCode,
      passingScore: certificate.passingScore,
      qrCode: certificate.qrCodeUrl,
    };

    const pdfBuffer = await generateCertificatePDF(certificateData);
    const blob = new Blob([new Uint8Array(pdfBuffer)], { type: 'application/pdf' });

    return new NextResponse(blob, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${certificate.uniqueCode}.pdf"`,
      },
    });
  } catch (error) {
    console.error('Download certificate error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
