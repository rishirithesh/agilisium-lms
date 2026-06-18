'use client';

import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import Link from 'next/link';
import { BookOpen, Users } from 'lucide-react';

interface Props {
  course: {
    id: string;
    name: string;
    description: string;
    moduleCount: number;
    enrollmentsCount: number;
  };
}

export default function CourseSummaryCard({ course }: Props) {
  return (
    <Card className="flex flex-col justify-between">
      <CardHeader>
        <CardTitle className="text-lg line-clamp-1">{course.name}</CardTitle>
        <CardDescription className="line-clamp-2 text-xs">{course.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2 text-sm text-slate-600">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            <span>{course.moduleCount} modules</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            <span>{course.enrollmentsCount} enrollments</span>
          </div>
        </div>
      </CardContent>
      <div className="p-4 bg-slate-50 border-t rounded-b-xl">
        <Button asChild size="sm" variant="outline" className="w-full">
          <Link href={`/admin/courses/${course.id}`}>Open</Link>
        </Button>
      </div>
    </Card>
  );
}
