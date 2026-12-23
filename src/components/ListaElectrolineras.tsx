"use client";

import type { Conector, Electrolinera } from "@/lib/ocm/types";

function EstadoPunto({ operativo }: { operativo: boolean | null }) {
  if (operativo === true) {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Operativa
      </span>
    );
  }
  if (operativo === false) {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-red-500">
        <span className="h-1.5 w-1.5 rounded-full bg-red-500" /> Fuera de servicio
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
      <span className="h-1.5 w-1.5 rounded-full bg-slate-400" /> Sin datos
    </span>
  );
}

function etiquetaConector(c: Conector): string {
  const partes = [c.tipo];
  if (c.potenciaKw != null) partes.push(`${c.potenciaKw} kW`);
  if (c.corriente) partes.push(c.corriente);
  let txt = partes.join(" · ");
  if (c.cantidad > 1) txt += ` ×${c.cantidad}`;
  return txt;
}

export function ListaElectrolineras({ items }: { items: Electrolinera[] }) {
  if (items.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-slate-400">
        No hay electrolineras para mostrar.
      </p>
    );
  }

  return (
    <ol className="space-y-2.5">
      {items.map((e, i) => {
        const primera = i === 0;
        const subtitulo = [
          e.municipio,
          e.distanciaKm != null ? `📍 ${e.distanciaKm} km` : null,
          e.operador,
        ]
          .filter(Boolean)
          .join(" · ");

        return (
          <li
            key={e.id}
            className={`flex items-start gap-3 rounded-2xl p-3.5 shadow-sm transition ${
              primera
                ? "bg-emerald-50/70 ring-2 ring-emerald-500/60 dark:bg-emerald-500/10"
                : "bg-white ring-1 ring-black/5 dark:bg-slate-900 dark:ring-white/10"
            }`}
          >
            <span
              className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold ${
                primera
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              {i + 1}
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="truncate font-semibold">{e.titulo}</span>
                {e.rapida && (
                  <span className="shrink-0 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-950">
                    ⚡ rápida
                  </span>
                )}
              </div>
              {subtitulo && (
                <div className="truncate text-xs text-slate-400">{subtitulo}</div>
              )}

              <div className="mt-1.5 flex flex-wrap gap-1">
                {e.conectores.map((c, j) => (
                  <span
                    key={j}
                    className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                  >
                    {etiquetaConector(c)}
                  </span>
                ))}
                {e.conectores.length === 0 && (
                  <span className="text-[11px] text-slate-400">
                    Sin datos de conectores
                  </span>
                )}
              </div>

              {e.coste && (
                <div className="mt-1 text-[11px] text-slate-400">
                  💶 {e.coste}{" "}
                  <span className="text-slate-300 dark:text-slate-500">
                    · orientativo
                  </span>
                </div>
              )}
            </div>

            <div className="shrink-0 text-right">
              <div className="text-xl font-bold tabular-nums leading-none">
                {e.potenciaMaxKw ?? "—"}
                <span className="ml-0.5 text-xs font-medium text-slate-400">
                  kW
                </span>
              </div>
              <div className="mt-1.5">
                <EstadoPunto operativo={e.operativo} />
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
