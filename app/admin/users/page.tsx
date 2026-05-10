import prisma from "@/lib/prisma";
import { GlassCard } from "@/components/ui/glass-card";
import { AdminDeleteUserButton } from "@/components/admin/admin-delete-user-button";

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { trips: true } } },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Users</h1>
      <GlassCard>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-left">
            <thead>
              <tr className="text-muted-foreground">
                <th className="py-2">Email</th>
                <th>Role</th>
                <th>Trips</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-t border-white/10">
                  <td className="py-2 text-white">{u.email}</td>
                  <td className="text-muted-foreground">{u.role}</td>
                  <td className="text-muted-foreground">{u._count.trips}</td>
                  <td className="text-right">
                    <AdminDeleteUserButton userId={u.id} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}
