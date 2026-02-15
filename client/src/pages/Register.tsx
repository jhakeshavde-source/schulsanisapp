import { useAuth } from "@/hooks/use-auth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Redirect, Link } from "wouter";
import { Loader2, UserPlus } from "lucide-react";
import { insertUserSchema } from "@shared/schema";

const registerSchema = insertUserSchema.extend({
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwörter stimmen nicht überein",
  path: ["confirmPassword"],
});

type RegisterData = z.infer<typeof registerSchema>;

export default function Register() {
  const { user, register, isLoading } = useAuth();
  
  const form = useForm<RegisterData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: "student" // Force student role for public registration
    }
  });

  if (isLoading) return null;
  if (user) return <Redirect to="/" />;

  const onSubmit = (data: RegisterData) => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { confirmPassword, ...submitData } = data;
    register.mutate(submitData);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md space-y-8 rounded-2xl bg-white p-8 shadow-xl">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-blue-600 mb-4">
            <UserPlus className="h-8 w-8" />
          </div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">
            Schüler Registrierung
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Erstelle ein Konto, um Sanitäter rufen zu können
          </p>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
             <div className="space-y-2 col-span-2">
              <label className="text-sm font-medium" htmlFor="name">Vollständiger Name</label>
              <input
                id="name"
                className="input-field"
                placeholder="Max Mustermann"
                {...form.register("name")}
              />
              {form.formState.errors.name && <p className="text-xs text-red-500">{form.formState.errors.name.message}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="username">Benutzername</label>
            <input
              id="username"
              className="input-field"
              placeholder="max.mustermann"
              {...form.register("username")}
            />
            {form.formState.errors.username && <p className="text-xs text-red-500">{form.formState.errors.username.message}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="class">Klasse</label>
            <input
              id="class"
              className="input-field"
              placeholder="z.B. 10b"
              {...form.register("class")}
            />
            {form.formState.errors.class && <p className="text-xs text-red-500">{form.formState.errors.class.message}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="password">Passwort</label>
            <input
              id="password"
              type="password"
              className="input-field"
              placeholder="••••••••"
              {...form.register("password")}
            />
            {form.formState.errors.password && <p className="text-xs text-red-500">{form.formState.errors.password.message}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="confirmPassword">Passwort bestätigen</label>
            <input
              id="confirmPassword"
              type="password"
              className="input-field"
              placeholder="••••••••"
              {...form.register("confirmPassword")}
            />
            {form.formState.errors.confirmPassword && <p className="text-xs text-red-500">{form.formState.errors.confirmPassword.message}</p>}
          </div>

          {register.error && (
            <div className="rounded-md bg-red-50 p-3 text-sm text-red-500">
              {register.error.message}
            </div>
          )}

          <button
            type="submit"
            disabled={register.isPending}
            className="btn-primary w-full h-11"
          >
            {register.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Registrieren
          </button>
        </form>

        <div className="text-center text-sm">
          <p className="text-slate-500">
            Bereits registriert?{" "}
            <Link href="/login" className="font-semibold text-primary hover:underline">
              Anmelden
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
