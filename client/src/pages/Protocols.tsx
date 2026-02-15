import { useProtocols } from "@/hooks/use-protocols";
import { format } from "date-fns";
import { de } from "date-fns/locale";
import { Link } from "wouter";
import { Plus, FileText, Calendar, User, Search } from "lucide-react";
import { useState } from "react";

export default function Protocols() {
  const { data: protocols, isLoading } = useProtocols();
  const [search, setSearch] = useState("");

  const filteredProtocols = protocols?.filter(p => 
    p.patientFirstName.toLowerCase().includes(search.toLowerCase()) ||
    p.patientLastName.toLowerCase().includes(search.toLowerCase()) ||
    p.date.includes(search)
  ) || [];

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Einsatzprotokolle</h1>
          <p className="text-muted-foreground mt-1">Dokumentation aller Einsätze</p>
        </div>
        <Link href="/protocols/new">
          <button className="btn-primary">
            <Plus className="mr-2 h-4 w-4" />
            Neues Protokoll
          </button>
        </Link>
      </div>

      <div className="flex items-center gap-2 bg-white p-2 rounded-lg border shadow-sm max-w-md">
        <Search className="h-4 w-4 text-slate-400 ml-2" />
        <input 
          className="flex-1 bg-transparent border-none text-sm focus:outline-none"
          placeholder="Suche nach Name oder Datum..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="rounded-xl border bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b text-slate-500 font-medium">
              <tr>
                <th className="px-6 py-4">Datum / Zeit</th>
                <th className="px-6 py-4">Patient</th>
                <th className="px-6 py-4">Art</th>
                <th className="px-6 py-4">Ort</th>
                <th className="px-6 py-4">Sanitäter</th>
                <th className="px-6 py-4">Aktionen</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-500">Lade Protokolle...</td>
                </tr>
              ) : filteredProtocols.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-500">Keine Protokolle gefunden.</td>
                </tr>
              ) : (
                filteredProtocols.map((protocol) => (
                  <tr key={protocol.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-medium text-slate-900">{protocol.date}</span>
                        <span className="text-slate-500 text-xs">{protocol.time} Uhr</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-slate-400" />
                        <span className="font-medium">{protocol.patientFirstName} {protocol.patientLastName}</span>
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-xs text-slate-600">{protocol.patientClass}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        protocol.type === 'accident' 
                          ? 'bg-orange-100 text-orange-800' 
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {protocol.type === 'accident' ? 'Unfall' : 'Erkrankung'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{protocol.location}</td>
                    <td className="px-6 py-4 text-slate-600 max-w-[200px] truncate" title={protocol.paramedicNames}>
                      {protocol.paramedicNames}
                    </td>
                    <td className="px-6 py-4">
                      <Link href={`/protocols/${protocol.id}`}>
                        <button className="text-primary hover:text-primary/80 font-medium text-xs">
                          Details ansehen
                        </button>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
