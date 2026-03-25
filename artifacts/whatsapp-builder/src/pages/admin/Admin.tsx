import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { Navbar } from "@/components/layout/Navbar";
import { useGetUsers, useGetAdminStats, useToggleAdmin, getGetUsersQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Users, FileText, ShoppingBag, ShieldCheck } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";

export default function Admin() {
  const { data: stats, isLoading: statsLoading } = useGetAdminStats();
  const { data: users, isLoading: usersLoading } = useGetUsers();
  const { mutate: toggleAdmin, isPending: toggling } = useToggleAdmin();
  
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleToggle = (id: number, currentStatus: boolean) => {
    toggleAdmin({ id }, {
      onSuccess: () => {
        toast({ title: `User is ${currentStatus ? 'no longer' : 'now'} an admin` });
        queryClient.invalidateQueries({ queryKey: getGetUsersQueryKey() });
      },
      onError: (err) => {
        toast({ title: "Failed", description: err.response?.data?.message, variant: "destructive" });
      }
    });
  };

  return (
    <ProtectedRoute requireAdmin={true}>
      <div className="min-h-screen bg-slate-50/50 pb-20">
        <Navbar />
        
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 md:pt-12">
          <div className="mb-8">
            <h1 className="text-3xl font-display font-bold text-foreground">Admin Portal</h1>
            <p className="text-muted-foreground mt-1">Platform overview and user management.</p>
          </div>

          {/* Stats */}
          {statsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              {[1,2,3].map(i => <div key={i} className="h-32 bg-card rounded-3xl border border-border animate-pulse" />)}
            </div>
          ) : stats && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              <div className="bg-card border border-border rounded-3xl p-6 shadow-sm flex items-center gap-6 relative overflow-hidden">
                <div className="w-16 h-16 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
                  <Users className="w-8 h-8" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Users</p>
                  <p className="text-4xl font-display font-bold">{stats.totalUsers}</p>
                </div>
              </div>
              <div className="bg-card border border-border rounded-3xl p-6 shadow-sm flex items-center gap-6">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                  <FileText className="w-8 h-8" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Pages</p>
                  <p className="text-4xl font-display font-bold">{stats.totalPages}</p>
                </div>
              </div>
              <div className="bg-card border border-border rounded-3xl p-6 shadow-sm flex items-center gap-6">
                <div className="w-16 h-16 rounded-2xl bg-purple-50 flex items-center justify-center text-purple-600">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Products</p>
                  <p className="text-4xl font-display font-bold">{stats.totalProducts}</p>
                </div>
              </div>
            </div>
          )}

          {/* Users Table */}
          <div className="bg-card border border-border rounded-3xl shadow-sm overflow-hidden">
            <div className="p-6 border-b border-border">
              <h2 className="text-xl font-bold">Registered Users</h2>
            </div>
            
            <div className="overflow-x-auto">
              {usersLoading ? (
                <div className="p-12 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-muted/50 text-muted-foreground text-sm font-medium">
                      <th className="p-4 pl-6 font-medium">User</th>
                      <th className="p-4 font-medium">Joined</th>
                      <th className="p-4 font-medium text-center">Pages</th>
                      <th className="p-4 font-medium">Role</th>
                      <th className="p-4 pr-6 text-right font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm divide-y divide-border">
                    {users?.map(user => (
                      <tr key={user.id} className="hover:bg-muted/20 transition-colors">
                        <td className="p-4 pl-6">
                          <p className="font-semibold text-foreground">{user.name}</p>
                          <p className="text-muted-foreground text-xs">{user.email}</p>
                        </td>
                        <td className="p-4 text-muted-foreground">
                          {format(new Date(user.createdAt), 'MMM d, yyyy')}
                        </td>
                        <td className="p-4 text-center font-medium">
                          {user.pageCount}
                        </td>
                        <td className="p-4">
                          {user.isAdmin ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
                              <ShieldCheck className="w-3.5 h-3.5" /> Admin
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-medium">
                              User
                            </span>
                          )}
                        </td>
                        <td className="p-4 pr-6 text-right">
                          <Button 
                            variant={user.isAdmin ? "outline" : "secondary"} 
                            size="sm"
                            disabled={toggling}
                            onClick={() => handleToggle(user.id, user.isAdmin)}
                            className="rounded-lg text-xs"
                          >
                            {user.isAdmin ? "Remove Admin" : "Make Admin"}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}
