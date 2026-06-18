'use client';

import React, { useState } from 'react';
import { createUserAccount } from '@/actions/admin';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const defaultFormState = {
  name: '',
  email: '',
  password: '',
  role: 'COURSE_ADMIN',
};

export function UserCreateForm() {
  const { toast } = useToast();
  const [formState, setFormState] = useState(defaultFormState);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field: string, value: string) => {
    setFormState((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);

    const result = await createUserAccount({
      name: formState.name,
      email: formState.email,
      password: formState.password,
      role: formState.role as any,
    });

    setSubmitting(false);

    if (result.error) {
      toast({ title: 'Create Failed', description: result.error, variant: 'destructive' });
    } else {
      toast({ title: 'Created', description: result.success });
      setFormState(defaultFormState);
    }
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label htmlFor="name">Name</Label>
          <Input
            id="name"
            value={formState.name}
            onChange={(event) => handleChange('name', event.target.value)}
            placeholder="Full name"
            required
          />
        </div>

        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            value={formState.email}
            onChange={(event) => handleChange('email', event.target.value)}
            placeholder="name@agilisium.com"
            required
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            value={formState.password}
            onChange={(event) => handleChange('password', event.target.value)}
            placeholder="Enter a strong password"
            required
          />
        </div>

        <div>
          <Label htmlFor="role">Role</Label>
          <Select value={formState.role} onValueChange={(value) => handleChange('role', value)}>
            <SelectTrigger id="role" className="w-full">
              <SelectValue placeholder="Select role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="COURSE_ADMIN">Course Admin</SelectItem>
              <SelectItem value="SESSION_HOST">Session Host</SelectItem>
              <SelectItem value="OVERALL_ADMIN">Overall Admin</SelectItem>
              <SelectItem value="STUDENT">Student</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2">
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Creating…' : 'Create User'}
        </Button>
      </div>
    </form>
  );
}
