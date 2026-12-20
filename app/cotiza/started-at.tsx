"use client";

import { useState } from "react";

/** Marca cuándo se abrió el formulario; los envíos instantáneos (bots) se descartan en el servidor. */
export function StartedAt() {
  const [t] = useState(() => Date.now());
  return <input type="hidden" name="startedAt" value={t} />;
}
