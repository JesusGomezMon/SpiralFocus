import { SiteFooter, SiteHeader } from "@/components/site-shell";
import { EMAIL } from "@/lib/brand";

export const metadata = {
  title: "Aviso de privacidad | Spiral Focus",
  description: "Cómo Spiral Focus trata los datos personales de quienes solicitan una cotización o contratan un servicio.",
};

const UPDATED = "20 de diciembre de 2026";

export default function AvisoPrivacidadPage() {
  return (
    <div className="sf-shell">
      <SiteHeader />
      <main className="sf-section">
        <article className="sf-wrap max-w-3xl space-y-6 text-[var(--text)]">
          <p className="sf-eyebrow">Legal</p>
          <h1 className="sf-display text-4xl md:text-5xl">Aviso de privacidad</h1>
          <p className="text-sm text-[var(--muted)]">Última actualización: {UPDATED}</p>

          <section className="space-y-2">
            <h2 className="sf-display text-2xl">Responsable</h2>
            <p>
              Jesús Eduardo Gómez Monroy, quien opera la marca Spiral Focus, con domicilio en Cancún, Quintana Roo, México, es responsable del
              tratamiento de tus datos personales. Contacto: <a className="underline" href={`mailto:${EMAIL}`}>{EMAIL}</a>.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="sf-display text-2xl">Datos que recabamos</h2>
            <p>
              Nombre, número de WhatsApp o teléfono, correo electrónico, nombre del negocio y la información que compartas sobre el servicio que
              te interesa (fecha, locación, tipo de sesión o producción). Pueden llegarnos por este sitio, por WhatsApp o por formularios de
              anuncios en Facebook e Instagram. No solicitamos datos personales sensibles.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="sf-display text-2xl">Para qué los usamos</h2>
            <p>Finalidades necesarias para el servicio que solicitas:</p>
            <ul className="list-disc space-y-1 pl-6">
              <li>Responder tu solicitud y enviarte una cotización.</li>
              <li>Agendar, realizar y entregar la sesión o producción contratada.</li>
              <li>Registrar anticipos y pagos y darles seguimiento.</li>
            </ul>
            <p>Finalidades adicionales, que puedes rechazar en cualquier momento escribiendo al correo de contacto:</p>
            <ul className="list-disc space-y-1 pl-6">
              <li>Enviarte propuestas de nuevos servicios o renovaciones.</li>
              <li>Mostrar fotografías del trabajo en nuestro portafolio, únicamente con tu autorización expresa y por separado.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="sf-display text-2xl">Con quién se comparten</h2>
            <p>
              No vendemos ni rentamos tus datos. Solo los manejan proveedores que nos dan servicios tecnológicos (alojamiento del sitio, base de
              datos y correo) para las finalidades descritas. Fuera de eso, solo los compartiríamos cuando una autoridad competente lo requiera
              conforme a la ley.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="sf-display text-2xl">Tus derechos</h2>
            <p>
              Puedes acceder a tus datos, rectificarlos, cancelarlos u oponerte a su uso (derechos ARCO), así como revocar tu consentimiento o
              pedir que dejemos de contactarte, escribiendo a <a className="underline" href={`mailto:${EMAIL}`}>{EMAIL}</a> con tu nombre, el
              medio por el que nos contactaste y lo que solicitas. Te responderemos por el mismo medio.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="sf-display text-2xl">Cambios a este aviso</h2>
            <p>Cualquier cambio se publicará en esta página con su fecha de actualización.</p>
          </section>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
