import { useUsers, useCreateUser } from "@/hooks/use-users";
import { useAuth } from "@/hooks/use-auth";
import { UserPlus, Shield, User as UserIcon, GraduationCap, Loader2 } from "lucide-react";
import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertUserSchema, type InsertUser } from "@shared/schema";
import { Redirect } from "wouter";

export default function Users() {
  const { user } = useAuth();
  const { data: users, isLoading } = useUsers();
  const createUser = useCreateUser();
  const [open, setOpen] = useState(false);

  // Security check - client side only (server also protects)
  if (user?.role !== "admin") return <Redirect to="/" />;

  const form = useForm<InsertUser>({
    resolver: zodResolver(insertUserSchema),
    defaultValues: {
      role: "paramedic",
      class: ""
    }
  });

  const onSubmit = (data: InsertUser) => {
    createUser.mutate(data, {
      onSuccess: () => {
        setOpen(false);
        form.reset();
      }
    });
  };

  const getRoleIcon = (role: string) => {
    switch(role) {
      case "admin": return <Shield className="h-4 w-4 text-purple-600" />;
      case "paramedic": return <UserIcon className="h-4 w-4 text-red-600" />;
      default: return <GraduationCap className="h-4 w-4 text-blue-600" />;
    }
  };

  const getRoleLabel = (role: string) => {
    switch(role) {
      case "admin": return "Administrator";
      case "paramedic": return "Sanitäter";
      case "student": return "Schüler";
      default: return role;
    }
  };

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Benutzerverwaltung</h1>
          <p className="text-muted-foreground mt-1">Sanitäter und Admins verwalten</p>
        </div>

        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger asChild>
            <button className="btn-primary">
              <UserPlus className="mr-2 h-4 w-4" />
              Neuer Benutzer
            </button>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 animate-in fade-in" />
            <Dialog.Content className="fixed left-[50%] top-[50%] z-50 w-full max-w-md translate-x-[-50%] translate-y-[-50%] rounded-xl bg-white p-6 shadow-lg animate-in zoom-in-95 duration-200">
              <Dialog.Title className="text-xl font-bold mb-4">Neuen Benutzer erstellen</Dialog.Title>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Name</label>
                  <input className="input-field" placeholder="Vollständiger Name" {...form.register("name")} />
                  {form.formState.errors.name && <p className="text-xs text-red-500">{form.formState.errors.name.message}</p>}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Benutzername</label>
                  <input className="input-field" placeholder="username" {...form.register("username")} />
                  {form.formState.errors.username && <p className="text-xs text-red-500">{form.formState.errors.username.message}</p>}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Rolle</label>
                  <select className="input-field" {...form.register("role")}>
                    <option value="paramedic">Sanitäter</option>
                    <option value="admin">Administrator</option>
                    <option value="student">Schüler</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Passwort</label>
                  <input type="password" className="input-field" placeholder="••••••••" {...form.register("password")} />
                  {form.formState.errors.password && <p className="text-xs text-red-500">{form.formState.errors.password.message}</p>}
                </div>

                <div className="flex gap-3 mt-6">
                  <Dialog.Close asChild>
                    <button type="button" className="flex-1 rounded-md px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
                      Abbrechen
                    </button>
                  </Dialog.Close>
                  <button 
                    type="submit" 
                    disabled={createUser.isPending}
                    className="flex-1 rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90 disabled:opacity-50"
                  >
                    {createUser.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Erstellen"}
                  </button>
                </div>
              </form>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>

      <div className="rounded-xl border bg-white shadow-sm overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b text-slate-500 font-medium">
            <tr>
              <th className="px-6 py-4">Name</th>
              <th className="px-6 py-4">Benutzername</th>
              <th className="px-6 py-4">Rolle</th>
              <th className="px-6 py-4">Klasse</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {isLoading ? (
              <tr><td colSpan={4} className="p-8 text-center">Lade...</td></tr>
            ) : users?.map((u) => (
              <tr key={u.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 font-medium">{u.name}</td>
                <td className="px-6 py-4 text-slate-500">{u.username}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    {getRoleIcon(u.role)}
                    <span>{getRoleLabel(u.role)}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-slate-500">{u.class || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
