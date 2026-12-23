"use client";

import { useActionState, useRef, useState } from "react";
import { createAppointment, type AgendaFormState } from "@/lib/crm/agenda-actions";
import { DEFAULT_COLOR, EVENT_COLORS } from "@/lib/crm/calendar-colors";
import { PhoneInput } from "./phone-input";
import { buttonClass, ghostButtonClass, inputClass } from "./ui";

type LeadOption = { id: string; name: string | null; contactName: string; phone: string | null };

const DURATIONS = [
  { v: 30, l: "30 min" },
  { v: 60, l: "1 hora" },
  { v: 90, l: "1 h 30" },
  { v: 120, l: "2 horas" },
  { v: 180, l: "3 horas" },
  { v: 240, l: "4 horas" },
  { v: 480, l: "8 horas" },
];

export function AgendaForm({ leads, today }: { leads: LeadOption[]; today: string }) {
  const [state, action, pending] = useActionState<AgendaFormState, FormData>(createAppointment, { status: "idle" });
  const [leadId, setLeadId] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const forceRef = useRef<HTMLInputElement>(null);
  const lead = leads.find((l) => l.id === leadId);
  // Si algo falla, el servidor regresa lo escrito: el formulario se vuelve a pintar con eso y solo se marca la casilla con error.
  const v: Record<string, string> = "values" in state ? state.values : {};
  const field = state.status === "error" ? state.field : undefined;
  const fieldMessage = state.status === "error" ? state.message : "";
  const bad = (name: string) => (field === name ? "!border-red-500 ring-2 ring-red-200" : "");
  const errorProps = (name: string) =>
    field === name ? { "aria-invalid": true as const, "aria-describedby": `${name}-error`, autoFocus: true } : {};
  const fieldError = (name: string) =>
    field === name ? (
      <span className="mt-1 block text-xs font-medium text-red-700" id={`${name}-error`}>
        {fieldMessage}
      </span>
    ) : null;

  return (
    <form autoComplete="off"
      action={action}
      className="grid gap-3"
      key={state.status === "ok" ? state.message : "seq" in state ? String(state.seq) : "form"}
      ref={formRef}
    >
      <input name="force" ref={forceRef} type="hidden" value="" />

      {state.status === "ok" && (
        <p className="rounded-md border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-900" role="status">
          {state.message}
        </p>
      )}
      {state.status === "error" && (
        <p className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-900" role="alert">
          {field ? "Corrige la casilla marcada en rojo; lo demás se quedó como lo escribiste." : state.message}
        </p>
      )}
      {state.status === "conflict" && (
        <div className="rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900" role="alert">
          <p className="font-medium">{state.message}:</p>
          <ul className="mt-1 list-disc pl-5">
            {state.conflicts.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <button
            className={`${ghostButtonClass} mt-2`}
            onClick={() => {
              if (forceRef.current) forceRef.current.value = "1";
              formRef.current?.requestSubmit();
            }}
            type="button"
          >
            Agendar de todos modos
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <label className="col-span-2 block text-sm sm:col-span-1">
          <span className="mb-1 block font-medium text-stone-700">Fecha *</span>
          <input className={`${inputClass} ${bad("date")}`} defaultValue={v.date ?? today} min={today} name="date" required type="date" {...errorProps("date")} />
          {fieldError("date")}
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-stone-700">Hora</span>
          <input className={`${inputClass} ${bad("time")}`} defaultValue={v.time} name="time" step={900} type="time" {...errorProps("time")} />
          {fieldError("time")}
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-stone-700">Duración</span>
          <select className={`${inputClass} ${bad("duration")}`} defaultValue={v.duration ?? 60} name="duration">
            {DURATIONS.map((d) => (
              <option key={d.v} value={d.v}>
                {d.l}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="block text-sm">
        <span className="mb-1 block font-medium text-stone-700">Cliente del CRM (opcional)</span>
        <select className={`${inputClass} ${bad("leadId")}`} name="leadId" onChange={(e) => setLeadId(e.target.value)} value={leadId}>
          <option value="">— Cliente nuevo o sin ficha —</option>
          {leads.map((l) => (
            <option key={l.id} value={l.id}>
              {l.name ? `${l.name} · ${l.contactName}` : l.contactName}
            </option>
          ))}
        </select>
        {fieldError("leadId")}
      </label>

      {!lead && (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-stone-700">¿Con quién? *</span>
            <input autoComplete="off" className={`${inputClass} ${bad("contactName")}`} defaultValue={v.contactName} name="contactName" placeholder="Nombre" {...errorProps("contactName")} />
            {fieldError("contactName")}
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-stone-700">WhatsApp</span>
            <PhoneInput className={inputClass} defaultValue={v.phone} invalid={field === "phone"} />
          </label>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-stone-700">Tipo de sesión</span>
          <input className={`${inputClass} ${bad("title")}`} defaultValue={v.title} list="agenda-tipos" name="title" placeholder="Ej. Sesión de pareja" {...errorProps("title")} />
          {fieldError("title")}
          <datalist id="agenda-tipos">
            <option value="Sesión personal" />
            <option value="Sesión de pareja" />
            <option value="Sesión familiar" />
            <option value="Sesión de producto" />
            <option value="Sesión gastronómica" />
            <option value="Cobertura de evento" />
            <option value="Grabación de reels" />
            <option value="Llamada de cotización" />
          </datalist>
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-stone-700">Lugar</span>
          <input className={`${inputClass} ${bad("location")}`} defaultValue={v.location} name="location" placeholder="Ej. Playa Delfines" {...errorProps("location")} />
          {fieldError("location")}
        </label>
      </div>

      <fieldset className="text-sm">
        <legend className="mb-1 font-medium text-stone-700">Color en el calendario</legend>
        <div className="flex flex-wrap gap-2">
          {Object.entries(EVENT_COLORS).map(([id, c]) => (
            <label className="cursor-pointer" key={id} title={c.name}>
              <input className="peer sr-only" defaultChecked={id === (v.color ?? DEFAULT_COLOR)} name="color" type="radio" value={id} />
              <span
                aria-hidden
                className="block size-7 rounded-full ring-offset-2 peer-checked:ring-2 peer-checked:ring-stone-900 peer-focus-visible:ring-2 peer-focus-visible:ring-sky-500"
                style={{ background: c.hex }}
              />
              <span className="sr-only">{c.name}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <label className="block text-sm">
        <span className="mb-1 block font-medium text-stone-700">Notas</span>
        <textarea className={`${inputClass} ${bad("notes")}`} defaultValue={v.notes} maxLength={2000} name="notes" rows={2} {...errorProps("notes")} />
        {fieldError("notes")}
      </label>

      <button
        className={`${buttonClass} w-full py-3 sm:w-auto`}
        disabled={pending}
        onClick={() => {
          if (forceRef.current) forceRef.current.value = "";
        }}
        type="submit"
      >
        {pending ? "Agendando…" : "Agendar sesión"}
      </button>
    </form>
  );
}
