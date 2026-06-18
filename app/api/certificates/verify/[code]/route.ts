import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

interface RouteParams {
  params: {
    code: string;
  };
}

export async function GET(req: Request, { params }: RouteParams) {
  try {
    const certificate = await db.certificate.findUnique({
      where: { uniqueCode: params.code },
      include: {
        student: true,
        course: true,
      },
    });

    if (!certificate) {
      return NextResponse.json({ success: false, error: 'Certificate not found' }, { status: 404 });
    }

    if (certificate.revokedAt) {
      return NextResponse.json(
        {
          success: true,
          data: {
            ...certificate,
            isValid: false,
            revokedAt: certificate.revokedAt,
          },
        },
        { status: 200 },
      );
    }

    // Record verification
    await db.certificateVerification.create({
      data: {
        uniqueCode: params.code,
        isValid: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          ...certificate,
          isValid: true,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error('Verify certificate error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
