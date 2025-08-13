"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Trash2, Loader2, FilePenLine } from "lucide-react";
import {
  fetchAllUsers,
  createNewUser,
  deleteUserById,
  updateUserById,
} from "@/services/api";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";

// Definisikan tipe data User
interface User {
  id: number;
  email: string;
  name: string | null;
  role: "ADMIN" | "USER";
  createdAt: string;
}

export const UserManagement = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newUser, setNewUser] = useState({
    email: "",
    password: "",
    role: "USER" as "USER" | "ADMIN",
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const { user } = useAuth();

  const getUsers = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetchAllUsers();
      if (response.status === "success") {
        setUsers(response.data);
      }
    } catch (error) {
      console.error("Failed to fetch users:", error);
      toast("Gagal mengambil data pengguna.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    getUsers();
  }, [getUsers]);

  const handleCreateUser = async () => {
    if (!newUser.email || !newUser.password) {
      setFormError("Email dan password harus diisi.");
      return;
    }
    setFormError(null);

    try {
      const response = await createNewUser(newUser);
      if (response.status === "success") {
        toast("Pengguna baru berhasil dibuat.");
        setIsCreateDialogOpen(false);
        setNewUser({ email: "", password: "", role: "USER" });
        getUsers();
      }
    } catch (error: any) {
      const message =
        error.response?.data?.message || "Gagal membuat pengguna.";
      setFormError(message);
    }
  };

  const handleDeleteUser = async (userId: number) => {
    try {
      const response = await deleteUserById(userId);
      if (response.status === "success") {
        toast("Pengguna berhasil dihapus.");
        getUsers();
      }
    } catch (error) {
      console.error("Failed to delete user:", error);
      toast("Gagal menghapus pengguna.");
    }
  };

  const handleOpenEditDialog = (user: User) => {
    setCurrentUser(user);
    setIsEditDialogOpen(true);
    setFormError(null);
  };

  const handleUpdateUser = async () => {
    if (!currentUser) return;

    try {
      // Hanya kirim data yang diubah
      const dataToUpdate = {
        name: currentUser.name ?? "",
        email: currentUser.email ?? "",
        role: currentUser.role ?? "",
      };

      const response = await updateUserById(currentUser.id, dataToUpdate);

      if (response.status === "success") {
        toast("Pengguna berhasil diperbarui.");
        setIsEditDialogOpen(false);
        setCurrentUser(null);
        getUsers(); // Refresh tabel
      }
    } catch (error: any) {
      const message =
        error.response?.data?.message || "Gagal memperbarui pengguna.";
      setFormError(message);
    }
  };

  if (user?.role !== "ADMIN") {
    return (
      <div className="min-h-screen w-full flex items-center justify-center">
        You are not authorized to access this page.
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">User Management</h2>
          <p className="text-muted-foreground">
            Kelola pengguna sistem dan izin akses mereka
          </p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" /> Add User
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New User</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              {formError && <p className="text-sm text-red-500">{formError}</p>}

              <div>
                <label className="text-sm font-medium">Email</label>
                <Input
                  type="email"
                  value={newUser.email}
                  onChange={(e) =>
                    setNewUser((prev) => ({ ...prev, email: e.target.value }))
                  }
                  placeholder="user@example.com"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Password</label>
                <Input
                  type="password"
                  value={newUser.password}
                  onChange={(e) =>
                    setNewUser((prev) => ({
                      ...prev,
                      password: e.target.value,
                    }))
                  }
                  placeholder="Enter password"
                />
              </div>

              <div>
                <label className="text-sm font-medium">Role</label>
                <Select
                  value={newUser.role}
                  // Perhatikan: Backend mengharapkan 'USER' atau 'ADMIN' (uppercase)
                  onValueChange={(value: "USER" | "ADMIN") =>
                    setNewUser((prev) => ({ ...prev, role: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="USER">User</SelectItem>
                    <SelectItem value="ADMIN">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleCreateUser} className="w-full">
                Create User
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>System Users</CardTitle>
          <CardDescription>
            Semua pengguna terdaftar dan level akses mereka
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : users.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Tidak ada pengguna ditemukan
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">{user.name}</TableCell>
                    <TableCell className="font-medium">{user.email}</TableCell>
                    <TableCell>
                      {/* Perhatikan: `role` dari API adalah uppercase */}
                      <Badge
                        variant={
                          user.role === "ADMIN" ? "default" : "secondary"
                        }
                      >
                        {user.role}
                      </Badge>
                    </TableCell>
                    {/* Perhatikan: field dari API adalah `createdAt` (camelCase) */}
                    <TableCell>
                      {new Date(user.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleOpenEditDialog(user)}
                      >
                        <FilePenLine className="h-4 w-4" />
                      </Button>

                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-500 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete User</AlertDialogTitle>
                            <AlertDialogDescription>
                              Anda yakin ingin menghapus {user.email}? Tindakan
                              ini tidak dapat dibatalkan.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDeleteUser(user.id)}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit User: {currentUser?.email}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {formError && <p className="text-sm text-red-500">{formError}</p>}

            <div>
              <label className="text-sm font-medium">Nama</label>
              <Input
                value={currentUser?.name || ""}
                onChange={(e) =>
                  setCurrentUser((prev) =>
                    prev ? { ...prev, name: e.target.value } : null
                  )
                }
                placeholder="Nama lengkap pengguna"
              />
            </div>

            <div>
              <label className="text-sm font-medium">Email</label>
              <Input
                type="email"
                value={currentUser?.email || ""}
                onChange={(e) =>
                  setCurrentUser((prev) =>
                    prev ? { ...prev, email: e.target.value } : null
                  )
                }
                placeholder="user@example.com"
              />
            </div>

            <div>
              <label className="text-sm font-medium">Role</label>
              <Select
                value={currentUser?.role}
                onValueChange={(value: "USER" | "ADMIN") =>
                  setCurrentUser((prev) =>
                    prev ? { ...prev, role: value } : null
                  )
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USER">User</SelectItem>
                  <SelectItem value="ADMIN">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button onClick={handleUpdateUser} className="w-full">
              Save Changes
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
