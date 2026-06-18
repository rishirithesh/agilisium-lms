import React from 'react';
import Link from 'next/link';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Award, Download, ShieldCheck } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminCertificatesPage() {
  const session = await auth();
  if (!session?.user) {
    redirect('/login');
  }

  const certificates = await db.certificate.findMany({
    where: { revokedAt: null },
    include: {
      student: true,
      course: true,
    },
    orderBy: { issuedAt: 'desc' },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Certificates Registry</h1>
          <p className="text-sm text-muted-foreground">Review active certificate issuances across all courses and download verified completion assets.</p>
        </div>
        <Button asChild>
          <Link href="/admin/reports">
            <Download className="mr-2 h-4 w-4" /> Export Reports
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Total certificates</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold">{certificates.length}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Verification access</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-600">All certificates shown here are active and available for download by course learners and validation requests.</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Most recent issuance</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-600">
            {certificates[0] ? new Date(certificates[0].issuedAt).toLocaleDateString() : 'No certificates issued yet.'}
          </CardContent>
        </Card>
      </div>

      {certificates.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>No active certificates</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-600">Learners who complete final assessments and meet certification requirements will be listed here.</CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {certificates.map((certificate) => (
            <Card key={certificate.id}>
              <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <CardTitle>{certificate.course.name}</CardTitle>
                  <CardDescription className="text-sm text-slate-500">Issued to {certificate.student.name}</CardDescription>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                    <ShieldCheck className="mr-1 h-3.5 w-3.5" /> Valid
                  </span>
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/api/certificates/${certificate.id}/download`}>
                      <Download className="mr-2 h-4 w-4" /> Download
                    </Link>
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="grid gap-4 sm:grid-cols-2 text-sm text-slate-700">
                <div className="space-y-1">
                  <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Learner</div>
                  <div className="font-semibold">{certificate.student.name}</div>
                  <div className="text-xs text-slate-500">{certificate.student.email}</div>
                </div>
                <div className="space-y-1">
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
