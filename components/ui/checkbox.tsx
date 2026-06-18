'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { registerEmployee } from '@/actions/auth';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { UserPlus } from 'lucide-react';

export default function ProfileRegistrationGateway() {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const submitRegistryData = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const res = await registerEmployee({ name, email, password });
    setLoading(false);

    if (res.error) {
      toast({ title: 'Registration Blocked', description: res.error, variant: 'destructive' });
    } else {
      toast({ title: 'Registry Logged', description: 'Corporate security identity token initialized.' });
      router.push('/login');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-100">
      <Card className="w-full max-w-sm shadow-xl bg-white border">
        <CardHeader className="text-center space-y-1">
          <div className="mx-auto h-10 w-10 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-bold"><UserPlus /></div>
          <CardTitle className="text-xl">Initialize Platform Identity</CardTitle>
          <CardDescription className="text-xs">Bind hardware authentication states to directories.</CardDescription>
        </CardHeader>
        <form onSubmit={submitRegistryData}>
          <CardContent className="space-y-3 text-xs">
            <div className="space-y-1">
              <Label htmlFor="name">Complete Professional Descriptor</Label>
              <Input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="John Doe" required />
            </div>
            <div className="space-y-1">
              <Label htmlFor="email">Target Identity Node Mapping Address</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="j.doe@agilisium.com" required />
            </div>
            <div className="space-y-1">
              <Label htmlFor="password">Security Credentials Password Frame</Label>
              <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-3 pt-2">
            <Button type="submit" className="w-full text-xs bg-emerald-600 hover:bg-emerald-700 text-white" disabled={loading}>{loading ? 'Writing Core Tokens...' : 'Submit Profile Ingestion Parameters'}</Button>
            <p className="text-[11px] text-center text-muted-foreground">Identity vectors initialized? <Link href="/login" className="text-primary hover:underline font-semibold">Secure Entry Gateway</Link></p>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}