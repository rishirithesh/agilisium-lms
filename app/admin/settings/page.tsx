import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default async function AdminSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Platform Settings</h1>
        <p className="text-sm text-muted-foreground">Configure global LMS settings, user policies, and certification defaults.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Settings center</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-slate-600">
          System configuration controls will be available here for the overall administrator role.
        </CardContent>
      </Card>
    </div>
  );
}
