import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { NextResponse } from 'next/server';
import { generateCertificatePDF } from '@/lib/certificate';
import { uploadFile, getDownloadUrl } from '@/lib/storage';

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

    // Check access - student can only see own certificates
    if ((session.user as any).role === 'STUDENT' && certificate.studentId !== session.user.id) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    if (certificate.revokedAt) {
      return NextResponse.json({ success: false, error: 'Certificate has been revoked' }, { status: 410 });
    }

    return NextResponse.json({ success: true, data: certificate }, { status: 200 });
  } catch (error) {
    console.error('Get certificate error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
