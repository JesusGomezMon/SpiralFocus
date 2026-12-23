"use client";

import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";

const SKIP = new Set(["hidden", "submit", "button", "file", "password"]);

/**
 * Va dentro de un <form> cuya acción, si algo falla, regresa a la misma página con ?error=.
 * Guarda lo escrito al enviar y, si vuelve con error, lo pone de nuevo en su lugar y marca el campo
 * que indique ?campo=. Así un solo dato mal escrito no obliga a llenar todo otra vez.
 */
export function FormMemory({ id }: { id: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const params = useSearchParams();
  const error = params.get("error");
  const campo = params.get("campo");

  useEffect(() => {
    const form = ref.current?.closest("form");
    if (!form) return;
    const key = `sf-form:${id}`;

    if (error) {
      const saved = sessionStorage.getItem(key);
      if (saved) {
        const values = JSON.parse(saved) as Record<string, string[]>;
        for (const el of Array.from(form.elements) as (HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement)[]) {
          if (!el.name || SKIP.has(el.type) || !(el.name in values)) continue;
          const vals = values[el.name];
          if (el instanceof HTMLInputElement && (el.type === "checkbox" || el.type === "radio")) el.checked = vals.includes(el.value);
          else el.value = vals[0] ?? "";
        }
      }
      // Solo marca la casilla en el formulario que se envió (en una página puede haber varios con el mismo campo).
      if (campo && saved) {
        const bad = form.elements.namedItem(campo);
        if (bad instanceof HTMLElement) {
          bad.setAttribute("aria-invalid", "true");
          bad.classList.add("!border-red-500", "ring-2", "ring-red-200");
          bad.focus();
          const clear = () => {
            bad.removeAttribute("aria-invalid");
            bad.classList.remove("!border-red-500", "ring-2", "ring-red-200");
          };
          bad.addEventListener("input", clear, { once: true });
        }
      }
    }
    sessionStorage.removeItem(key);

    const save = () => {
      const values: Record<string, string[]> = {};
      for (const [k, v] of new FormData(form).entries()) {
        const el = form.elements.namedItem(k);
        if (el instanceof HTMLInputElement && SKIP.has(el.type)) continue;
        if (typeof v === "string") (values[k] ??= []).push(v);
      }
      sessionStorage.setItem(key, JSON.stringify(values));
    };
    form.addEventListener("submit", save);
    return () => form.removeEventListener("submit", save);
  }, [id, error, campo]);

  return <span hidden ref={ref} />;
}
