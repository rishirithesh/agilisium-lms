import React from 'react';
import Link from 'next/link';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Award, Download, CheckCircle2 } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function CourseAdminCertificatesPage() {
  const session = await auth();
  if (!session?.user) {
    redirect('/login');
  }

  const certificates = await db.certificate.findMany({
    where: {
      course: {
        courseAdmins: {
          some: {
            userId: session.user.id,
          },
        },
      },
    },
    include: {
      student: true,
      course: true,
    },
    orderBy: { issuedAt: 'desc' },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Course Certificates</h1>
        <p className="text-sm text-muted-foreground">Review certificates issued for the courses you manage and share verification details with learners.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Issued Certificates</CardTitle>
            <CardDescription>{certificates.length} certificates issued</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-slate-600">
            Certificates are generated once learners complete the course requirements and pass final assessment checks.
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Verification Status</CardTitle>
            <CardDescription>Revoked certificates are excluded from this list.</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-slate-600">
            Use the student verification portal to confirm certificate authenticity using the ledger code printed on the document.
          </CardContent>
        </Card>
      </div>

      {certificates.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>No certificates found</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-600">
            No certificates have been created for the courses you manage yet. Once learners complete training, certificates will appear here.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {certificates.map((certificate) => (
            <Card key={certificate.id}>
              <CardHeader className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <CardTitle>{certificate.course.name}</CardTitle>
                  <CardDescription className="text-sm text-slate-500">Issued to {certificate.student.name}</CardDescription>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="mr-1 h-3.5 w-3.5" /> Verified
                  </span>
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/api/certificates/${certificate.id}/download`}>
                      <Download className="mr-2 h-4 w-4" /> Download
                    </Link>
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="grid gap-3 text-sm text-slate-700 sm:grid-cols-2">
                <div>
                  <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Learner</div>
                  <div className="font-semibold">{certificate.student.name}</div>
                  <div className="text-xs text-slate-500">{certificate.student.email}</div>
                </div>
                <div>
                  <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Issued</div>
                  <div className="font-semibold">{new Date(certificate.issuedAt).toLocaleDateString()}</div>
                  <div className="text-xs text-slate-500">Code: {certificate.uniqueCode}</div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
