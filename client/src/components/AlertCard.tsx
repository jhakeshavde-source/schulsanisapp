import { Alert, User } from "@shared/schema";
import { format } from "date-fns";
import { MapPin, Clock, User as UserIcon, CheckCircle, AlertCircle } from "lucide-react";
import { useUpdateAlertStatus } from "@/hooks/use-alerts";

type AlertCardProps = {
  alert: Alert & { student: User };
  showActions?: boolean;
};

export function AlertCard({ alert, showActions = false }: AlertCardProps) {
  const updateStatus = useUpdateAlertStatus();

  const getStatusColor = (status: string) => {
    switch (status) {
      case "open": return "bg-red-100 text-red-700 border-red-200";
      case "in_progress": return "bg-yellow-100 text-yellow-700 border-yellow-200";
      case "resolved": return "bg-green-100 text-green-700 border-green-200";
      default: return "bg-slate-100 text-slate-700";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "open": return "Offen";
      case "in_progress": return "In Bearbeitung";
      case "resolved": return "Erledigt";
      default: return status;
    }
  };

  return (
    <div className="group relative overflow-hidden rounded-xl border bg-white p-6 shadow-sm hover:shadow-md transition-all duration-300">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${getStatusColor(alert.status)}`}>
              {getStatusLabel(alert.status)}
            </span>
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {format(new Date(alert.createdAt || new Date()), "HH:mm")} Uhr
            </span>
          </div>
          <h3 className="font-semibold text-lg leading-none tracking-tight pt-2">
            {alert.location}
          </h3>
          {alert.description && (
            <p className="text-sm text-slate-600 mt-1">{alert.description}</p>
          )}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 text-sm text-slate-500">
        <UserIcon className="h-4 w-4" />
        <span>{alert.student?.name || "Unbekannter Schüler"}</span>
        {alert.student?.class && <span className="text-slate-400">• {alert.student.class}</span>}
      </div>

      {showActions && alert.status !== "resolved" && (
        <div className="mt-6 flex gap-2">
          {alert.status === "open" && (
            <button
              onClick={() => updateStatus.mutate({ id: alert.id, status: "in_progress" })}
              disabled={updateStatus.isPending}
              className="flex-1 inline-flex items-center justify-center rounded-lg bg-yellow-500 px-4 py-2 text-sm font-medium text-white hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 disabled:opacity-50 transition-colors"
            >
              <AlertCircle className="mr-2 h-4 w-4" />
              Übernehmen
            </button>
          )}
          
          <button
            onClick={() => updateStatus.mutate({ id: alert.id, status: "resolved" })}
            disabled={updateStatus.isPending}
            className="flex-1 inline-flex items-center justify-center rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 transition-colors"
          >
            <CheckCircle className="mr-2 h-4 w-4" />
            Abschließen
          </button>
        </div>
      )}
    </div>
  );
}
