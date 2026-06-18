'use client';

import React, { useState } from 'react';
import { Role } from '@prisma/client';
import { updateUserRole, deleteUserAccount } from '@/actions/admin';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Trash2 } from 'lucide-react';

interface UserTableRowProps {
  user: {
    id: string;
    name: string;
    email: string;
    role: Role;
  };
}

export function UserTableRow({ user }: UserTableRowProps) {
  const { toast } = useToast();
  const [currentRole, setCurrentRole] = useState<Role>(user.role);
  const [updating, setUpdating] = useState(false);

  const handleRoleChange = async (newRole: Role) => {
    setUpdating(true);
    const res = await updateUserRole({ userId: user.id, role: newRole });
    setUpdating(false);

    if (res.error) {
      toast({ title: 'Operation Failed', description: res.error, variant: 'destructive' });
    } else {
      setCurrentRole(newRole);
      toast({ title: 'Role Updated', description: res.success });
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Are you absolutely certain you wish to completely remove the profile for ${user.name}? This will sever all tracking records permanently.`)) return;
    setUpdating(true);
    const res = await deleteUserAccount(user.id);
    setUpdating(false);

    if (res.error) {
      toast({ title: 'Operation Failed', description: res.error, variant: 'destructive' });
    } else {
      toast({ title: 'User Purged', description: res.success });
    }
  };

  return (
    <tr className="border-b transition hover:bg-slate-50/50">
      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{user.name}</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{user.email}</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
        <Select value={currentRole} onValueChange={(val) => handleRoleChange(val as Role)} disabled={updating}>
          <SelectTrigger className="w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="STUDENT">Student (Employee)</SelectItem>
            <SelectItem value="SESSION_HOST">Session Host</SelectItem>
            <SelectItem value="COURSE_ADMIN">Course Admin</SelectItem>
            <SelectItem value="OVERALL_ADMIN">Overall Admin</SelectItem>
          </SelectContent>
        </Select>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
        <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10" onClick={handleDelete} disabled={updating}>
          <Trash2 className="h-4 w-4" />
        </Button>
      </td>
    </tr>
  );
}