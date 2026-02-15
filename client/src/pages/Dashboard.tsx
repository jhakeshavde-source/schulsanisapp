import { useAuth } from "@/hooks/use-auth";
import { useNotifications } from "@/hooks/use-notifications";
import { useAlerts, useCreateAlert } from "@/hooks/use-alerts";
import { AlertCard } from "@/components/AlertCard";
import { Loader2, MapPin, AlertTriangle, CheckCircle, Info } from "lucide-react";
import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertAlertSchema, type InsertAlert } from "@shared/schema";
import { format } from "date-fns";

export default function Dashboard() {
  const { user } = useAuth();
  useNotifications();

  if (!user) return null;

  if (user.role === "student") {
    return <StudentDashboard />;
  }

  return <ParamedicDashboard />;
}

function StudentDashboard() {
  const { data: alerts, isLoading } = useAlerts();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const createAlert = useCreateAlert();

  const form = useForm<InsertAlert>({
    resolver: zodResolver(insertAlertSchema),
    defaultValues: {
      location: "",
      description: ""
    }
  });

  const onSubmit = (data: InsertAlert) => {
    createAlert.mutate(data, {
      onSuccess: () => {
        setOpen(false);
        form.reset();
      }
    });
  };

  // Filter alerts for this student only
  const myAlerts = alerts?.filter(a => a.studentId === user?.id).sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  ) || [];

  return (
    <div className="container mx-auto max-w-lg px-4 py-8 space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-bold">Hallo, {user?.name}</h1>
        <p className="text-muted-foreground">Brauchst du Hilfe?</p>
      </div>

      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Trigger asChild>
          <button className="w-full aspect-square rounded-full bg-red-600 text-white shadow-xl shadow-red-200 hover:scale-105 active:scale-95 transition-all duration-300 flex flex-col items-center justify-center gap-4 group border-8 border-red-100">
            <AlertTriangle className="h-24 w-24 group-hover:animate-pulse" />
            <span className="text-2xl font-bold uppercase tracking-widest">Sanitäter rufen</span>
          </button>
        </Dialog.Trigger>
        
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 animate-in fade-in" />
          <Dialog.Content className="fixed left-[50%] top-[50%] z-50 w-full max-w-md translate-x-[-50%] translate-y-[-50%] rounded-xl bg-white p-6 shadow-lg animate-in zoom-in-95 duration-200">
            <Dialog.Title className="text-xl font-bold mb-4">Notruf absetzen</Dialog.Title>
            
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Wo bist du? (Raum/Ort)</label>
                <input
                  className="input-field"
                  placeholder="z.B. Raum 204 oder Pausenhof"
                  {...form.register("location")}
                />
                {form.formState.errors.location && <p className="text-xs text-red-500">{form.formState.errors.location.message}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Was ist passiert? (Optional)</label>
                <textarea
                  className="input-field min-h-[80px]"
                  placeholder="Kurze Beschreibung..."
                  {...form.register("description")}
                />
              </div>

              <div className="flex gap-3 mt-6">
                <Dialog.Close asChild>
                  <button type="button" className="flex-1 rounded-md px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
                    Abbrechen
                  </button>
                </Dialog.Close>
                <button 
                  type="submit" 
                  disabled={createAlert.isPending}
                  className="flex-1 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                >
                  {createAlert.isPending ? "Sende..." : "JETZT RUFEN"}
                </button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {myAlerts.length > 0 && (
        <div className="space-y-4">
          <h2 className="font-semibold text-lg flex items-center gap-2">
            <Info className="h-5 w-5" /> Deine Notrufe
          </h2>
          <div className="space-y-3">
            {myAlerts.map(alert => (
              <AlertCard key={alert.id} alert={alert} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ParamedicDashboard() {
  const { data: alerts, isLoading } = useAlerts();

  const activeAlerts = alerts?.filter(a => a.status !== "resolved").sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  ) || [];

  const resolvedAlerts = alerts?.filter(a => a.status === "resolved").slice(0, 5) || [];

  if (isLoading) return <div className="p-8"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Einsatzzentrale</h1>
        <p className="text-muted-foreground">Aktuelle Notrufe und Übersicht</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Active Alerts Section */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xl font-semibold flex items-center gap-2 text-red-600">
            <AlertTriangle className="h-5 w-5" /> Aktive Einsätze
          </h2>
          
          {activeAlerts.length === 0 ? (
            <div className="rounded-xl border-2 border-dashed border-slate-200 p-8 text-center text-slate-500 bg-slate-50/50">
              <CheckCircle className="mx-auto h-12 w-12 text-slate-300 mb-2" />
              <p>Keine aktiven Notrufe</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {activeAlerts.map(alert => (
                <AlertCard key={alert.id} alert={alert} showActions />
              ))}
            </div>
          )}
        </div>

        {/* Recent History / Stats */}
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-slate-700">Letzte Einsätze</h2>
          <div className="space-y-3">
            {resolvedAlerts.map(alert => (
              <div key={alert.id} className="p-4 rounded-lg bg-white border border-slate-100 shadow-sm opacity-75 hover:opacity-100 transition-opacity">
                <div className="flex justify-between items-start mb-1">
                  <span className="font-medium text-sm">{alert.location}</span>
                  <span className="text-xs text-slate-400">{format(new Date(alert.createdAt), "dd.MM HH:mm")}</span>
                </div>
                <p className="text-xs text-slate-500 line-clamp-2">{alert.description || "Keine Beschreibung"}</p>
                <div className="mt-2 text-xs font-medium text-green-600 bg-green-50 inline-block px-2 py-0.5 rounded-full">
                  Abgeschlossen
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
