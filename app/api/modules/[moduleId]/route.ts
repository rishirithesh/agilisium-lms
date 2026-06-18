import { NextResponse } from 'next/server';

// Module API endpoints are deprecated as of LMS v2.0
// The Module model has been removed from the data structure.
// Use Course → Session directly instead.
// Module endpoints will be fully removed in v2.1

interface RouteParams {
  params: {
    moduleId: string;
  };
}

export async function GET(req: Request, { params }: RouteParams) {
  return NextResponse.json(
    {
      success: false,
      error: 'Deprecated API endpoint',
      message: 'Module API endpoints have been deprecated as of LMS v2.0. The Module model has been removed. Query sessions directly instead.',
      migrateToUrl: '/api/sessions?courseId=<courseId>',
    },
    { status: 410 }, // 410 Gone - permanently moved
  );
}

export async function PATCH(req: Request, { params }: RouteParams) {
  return NextResponse.json(
    {
      success: false,
      error: 'Deprecated API endpoint',
      message: 'Module API endpoints have been deprecated as of LMS v2.0. The Module model has been removed. Update sessions directly instead.',
      migrateToUrl: '/api/sessions/<sessionId>',
    },
    { status: 410 },
  );
}

export async function DELETE(req: Request, { params }: RouteParams) {
  return NextResponse.json(
    {
      success: false,
      error: 'Deprecated API endpoint',
      message: 'Module API endpoints have been deprecated as of LMS v2.0. The Module model has been removed. Delete sessions directly instead.',
      migrateToUrl: '/api/sessions/<sessionId>',
    },
    { status: 410 },
  );
}
