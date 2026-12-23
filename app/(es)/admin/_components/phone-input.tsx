"use client";

import { useState } from "react";
import { phoneProblem } from "@/lib/crm/money";

/**
 * Teléfono de México que avisa en el momento si le sobran o faltan dígitos.
 * El navegador no deja enviar el formulario mientras esté mal, así que no se pierde nada de lo escrito.
 */
export function PhoneInput({
  name = "phone",
  defaultValue,
  className,
  placeholder = "998 123 4567",
  invalid,
}: {
  name?: string;
  defaultValue?: string;
  className?: string;
  placeholder?: string;
  /** El servidor marcó este campo. */
  invalid?: boolean;
}) {
  const [problem, setProblem] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const show = (touched && problem) || (invalid && !touched ? "Revisa este número" : null);
  return (
    <>
      <input
        autoComplete="off"
        aria-describedby={show ? `${name}-error` : undefined}
        aria-invalid={show ? true : undefined}
        autoFocus={invalid}
        className={`${className ?? ""} ${show ? "!border-red-500 ring-2 ring-red-200" : ""}`}
        defaultValue={defaultValue}
        inputMode="tel"
        name={name}
        onBlur={() => setTouched(true)}
        onChange={(e) => {
          const p = phoneProblem(e.target.value);
          e.target.setCustomValidity(p ?? "");
          setProblem(p);
          if (!p) setTouched(false);
        }}
        onInvalid={() => setTouched(true)}
        placeholder={placeholder}
        type="tel"
      />
      {show && (
        <span className="mt-1 block text-xs font-medium text-red-700" id={`${name}-error`}>
          {problem ?? show}
        </span>
      )}
    </>
  );
}
