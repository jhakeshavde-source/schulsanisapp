import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertProtocolSchema, type InsertProtocol } from "@shared/schema";
import { useCreateProtocol } from "@/hooks/use-protocols";
import { useLocation } from "wouter";
import { Loader2, ArrowLeft, Save } from "lucide-react";
import { format } from "date-fns";
import { useAuth } from "@/hooks/use-auth";

export default function CreateProtocol() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const createProtocol = useCreateProtocol();
  
  const form = useForm<InsertProtocol>({
    resolver: zodResolver(insertProtocolSchema),
    defaultValues: {
      date: format(new Date(), "yyyy-MM-dd"),
      time: format(new Date(), "HH:mm"),
      paramedicNames: user?.name || "",
      type: "illness",
      accidentDetails: { bodyPart: [] }, // Init array
      measures: {}
    }
  });

  const type = form.watch("type");

  const onSubmit = (data: InsertProtocol) => {
    createProtocol.mutate(data, {
      onSuccess: () => setLocation("/protocols")
    });
  };

  const bodyParts = [
    "Kopf", "Hals", "Schulter (L)", "Schulter (R)", 
    "Arm (L)", "Arm (R)", "Hand (L)", "Hand (R)",
    "Brust", "Bauch", "Rücken", 
    "Bein (L)", "Bein (R)", "Fuß (L)", "Fuß (R)"
  ];

  return (
    <div className="max-w-4xl mx-auto p-8 space-y-8">
      <div className="flex items-center gap-4">
        <button 
          onClick={() => setLocation("/protocols")}
          className="p-2 hover:bg-slate-100 rounded-full transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold">Neues Protokoll</h1>
          <p className="text-muted-foreground">Einsatz dokumentieren</p>
        </div>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        {/* Basic Info */}
        <div className="bg-white p-6 rounded-xl border shadow-sm space-y-6">
          <h2 className="text-lg font-semibold border-b pb-2">Allgemeine Informationen</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Datum</label>
              <input type="date" className="input-field" {...form.register("date")} />
              {form.formState.errors.date && <p className="text-xs text-red-500">{form.formState.errors.date.message}</p>}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Uhrzeit</label>
              <input type="time" className="input-field" {...form.register("time")} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Einsatzort</label>
              <input className="input-field" placeholder="z.B. Sporthalle" {...form.register("location")} />
              {form.formState.errors.location && <p className="text-xs text-red-500">{form.formState.errors.location.message}</p>}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Sanitäter</label>
              <input className="input-field" placeholder="Namen der Sanitäter" {...form.register("paramedicNames")} />
              {form.formState.errors.paramedicNames && <p className="text-xs text-red-500">{form.formState.errors.paramedicNames.message}</p>}
            </div>
          </div>
        </div>

        {/* Patient Info */}
        <div className="bg-white p-6 rounded-xl border shadow-sm space-y-6">
          <h2 className="text-lg font-semibold border-b pb-2">Patient</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Vorname</label>
              <input className="input-field" {...form.register("patientFirstName")} />
              {form.formState.errors.patientFirstName && <p className="text-xs text-red-500">{form.formState.errors.patientFirstName.message}</p>}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Nachname</label>
              <input className="input-field" {...form.register("patientLastName")} />
              {form.formState.errors.patientLastName && <p className="text-xs text-red-500">{form.formState.errors.patientLastName.message}</p>}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Klasse</label>
              <input className="input-field" {...form.register("patientClass")} />
              {form.formState.errors.patientClass && <p className="text-xs text-red-500">{form.formState.errors.patientClass.message}</p>}
            </div>
          </div>
        </div>

        {/* Type Selection */}
        <div className="bg-white p-6 rounded-xl border shadow-sm space-y-6">
          <h2 className="text-lg font-semibold border-b pb-2">Art des Einsatzes</h2>
          <div className="flex gap-4">
            <label className={`flex-1 p-4 rounded-lg border-2 cursor-pointer transition-all ${type === 'illness' ? 'border-primary bg-primary/5' : 'border-transparent bg-slate-50 hover:bg-slate-100'}`}>
              <input type="radio" value="illness" className="sr-only" {...form.register("type")} />
              <div className="text-center font-semibold">Erkrankung</div>
            </label>
            <label className={`flex-1 p-4 rounded-lg border-2 cursor-pointer transition-all ${type === 'accident' ? 'border-primary bg-primary/5' : 'border-transparent bg-slate-50 hover:bg-slate-100'}`}>
              <input type="radio" value="accident" className="sr-only" {...form.register("type")} />
              <div className="text-center font-semibold">Unfall</div>
            </label>
          </div>

          {type === 'illness' ? (
            <div className="space-y-4 animate-in fade-in slide-in-from-top-4 duration-300">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Schmerzen</label>
                  <select className="input-field" {...form.register("illnessDetails.pain")}>
                    <option value="none">Keine</option>
                    <option value="medium">Mittel</option>
                    <option value="strong">Stark</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Atmung</label>
                  <select className="input-field" {...form.register("illnessDetails.breathing")}>
                    <option value="spontaneous">Spontan</option>
                    <option value="shortness_of_breath">Atemnot</option>
                    <option value="hyperventilation">Hyperventilation</option>
                  </select>
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Puls</label>
                  <input className="input-field" placeholder="z.B. 80" {...form.register("illnessDetails.circulation.pulse")} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Blutdruck</label>
                  <input className="input-field" placeholder="z.B. 120/80" {...form.register("illnessDetails.circulation.bloodPressure")} />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Sonstiges</label>
                <textarea className="input-field min-h-[80px]" {...form.register("illnessDetails.other")} />
              </div>
            </div>
          ) : (
            <div className="space-y-4 animate-in fade-in slide-in-from-top-4 duration-300">
              <div className="space-y-2">
                <label className="text-sm font-medium">Unfallhergang</label>
                <select className="input-field" {...form.register("accidentDetails.context")}>
                  <option value="sport">Sportunterricht</option>
                  <option value="class">Unterricht</option>
                  <option value="break">Pause</option>
                  <option value="way_to_school">Schulweg</option>
                  <option value="other">Sonstiges</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Verletzungsart</label>
                <select className="input-field" {...form.register("accidentDetails.injuryType")}>
                  <option value="bruise">Prellung</option>
                  <option value="wound">Wunde</option>
                  <option value="fracture">Bruch</option>
                  <option value="other">Sonstiges</option>
                </select>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium block mb-2">Betroffene Körperteile</label>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2">
                  {bodyParts.map((part) => (
                    <label key={part} className="flex items-center gap-2 text-sm p-2 rounded hover:bg-slate-50 border cursor-pointer">
                      <input 
                        type="checkbox" 
                        value={part}
                        {...form.register("accidentDetails.bodyPart")}
                        className="rounded border-slate-300 text-primary focus:ring-primary"
                      />
                      {part}
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Beschreibung</label>
                <textarea className="input-field min-h-[80px]" placeholder="Was genau ist passiert?" {...form.register("accidentDetails.description")} />
              </div>
            </div>
          )}
        </div>

        {/* Measures */}
        <div className="bg-white p-6 rounded-xl border shadow-sm space-y-6">
          <h2 className="text-lg font-semibold border-b pb-2">Maßnahmen</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {[
              { id: "care", label: "Betreuung" },
              { id: "plaster", label: "Pflaster" },
              { id: "bandage", label: "Verband" },
              { id: "cooling", label: "Kühlung (PECH)" },
              { id: "parentsInformed", label: "Eltern informiert" },
              { id: "letterSent", label: "Brief mitgegeben" },
              { id: "doctorRecommended", label: "Arztbesuch empfohlen" },
              { id: "emergencyCall", label: "Notruf (112) abgesetzt" },
            ].map((measure) => (
              <label key={measure.id} className="flex items-center gap-2 p-3 rounded-lg border hover:bg-slate-50 cursor-pointer">
                <input 
                  type="checkbox" 
                  {...form.register(`measures.${measure.id}` as any)}
                  className="rounded border-slate-300 text-primary focus:ring-primary h-4 w-4"
                />
                <span className="font-medium">{measure.label}</span>
              </label>
            ))}
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Sonstige Maßnahmen</label>
            <textarea className="input-field min-h-[60px]" {...form.register("measures.other")} />
          </div>
        </div>

        <div className="flex justify-end gap-4">
          <button 
            type="button" 
            onClick={() => setLocation("/protocols")}
            className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-md"
          >
            Abbrechen
          </button>
          <button 
            type="submit" 
            disabled={createProtocol.isPending}
            className="btn-primary"
          >
            {createProtocol.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            Protokoll speichern
          </button>
        </div>
      </form>
    </div>
  );
}
