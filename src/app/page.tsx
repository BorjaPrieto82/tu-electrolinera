"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { ListaElectrolineras } from "@/components/ListaElectrolineras";
import type { Punto } from "@/components/MapaElectrolineras";
import { ThemeToggle } from "@/components/ThemeToggle";
import { cargarElectrolineras } from "@/lib/ocm/cargar";
import type { Electrolinera } from "@/lib/ocm/types";

const MapaElectrolineras = dynamic(
  () =>
    import("@/components/MapaElectrolineras").then((m) => m.MapaElectrolineras),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full items-center justify-center text-sm text-slate-400">
        Cargando mapa…
      </div>
    ),
  },
);

type Estado = "cargando" | "error" | "ok";

const DEFECTO: Punto = { lat: 43.3619, lon: -5.8494 }; // Oviedo
const RADIOS_KM = [5, 10, 15, 25, 50];
const CONECTORES = [
  { id: "", label: "Todos" },
  { id: "Type 2", label: "Type 2" },
  { id: "CCS", label: "CCS" },
  { id: "CHAdeMO", label: "CHAdeMO" },
];

export default function Home() {
  const [centro, setCentro] = useState<Punto>(DEFECTO);
  const [radioKm, setRadioKm] = useState(10);
  const [conector, setConector] = useState("");
  const [soloRapida, setSoloRapida] = useState(false);
  const [items, setItems] = useState<Electrolinera[]>([]);
  const [estado, setEstado] = useState<Estado>("cargando");

  // Al cargar, intenta centrar en tu ubicación.
  useEffect(() => {
    localizar();
  }, []);

  function localizar() {
    if (!("geolocation" in navigator)) return;
    navigator.geolocation.getCurrentPosition(
      (p) => setCentro({ lat: p.coords.latitude, lon: p.coords.longitude }),
      () => {},
      { timeout: 8000 },
    );
  }

  useEffect(() => {
    let cancelado = false;
    setEstado("cargando");
    cargarElectrolineras({ centro, radioKm })
      .then((d) => {
        if (!cancelado) {
          setItems(d);
          setEstado("ok");
        }
      })
      .catch(() => !cancelado && setEstado("error"));
    return () => {
      cancelado = true;
    };
  }, [centro, radioKm]);

  const filtradas = useMemo(
    () =>
      items.filter((e) => {
        if (soloRapida && !e.rapida) return false;
        if (
          conector &&
          !e.conectores.some((c) =>
            c.tipo.toLowerCase().includes(conector.toLowerCase()),
          )
        ) {
          return false;
        }
        return true;
      }),
    [items, soloRapida, conector],
  );

  const selectCls =
    "rounded-lg border border-black/10 bg-white px-2.5 py-1.5 text-sm font-medium text-slate-700 shadow-sm outline-none focus:ring-2 focus:ring-emerald-500 dark:border-white/15 dark:bg-slate-800 dark:text-slate-100";

  return (
    <div className="min-h-full pb-24">
      <header className="bg-gradient-to-br from-emerald-600 via-teal-500 to-cyan-500 text-white shadow-lg">
        <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 pb-10 pt-7">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/15 text-2xl backdrop-blur">
            ⚡
          </span>
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight">Tu Electrolinera</h1>
            <p className="text-sm text-emerald-50/90">
              Puntos de recarga cerca de ti, por cercanía y potencia.
            </p>
          </div>
          <div className="ml-auto self-start">
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4">
        <section className="-mt-5 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 dark:bg-slate-900 dark:ring-white/10">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={localizar}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-1.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:scale-95"
            >
              📍 Mi ubicación
            </button>
            <label className="inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
              Radio
              <select
                value={radioKm}
                onChange={(e) => setRadioKm(Number(e.target.value))}
                className={selectCls}
              >
                {RADIOS_KM.map((r) => (
                  <option key={r} value={r} className="text-black">
                    {r} km
                  </option>
                ))}
              </select>
            </label>
            <label className="inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
              Conector
              <select
                value={conector}
                onChange={(e) => setConector(e.target.value)}
                className={selectCls}
              >
                {CONECTORES.map((c) => (
                  <option key={c.id} value={c.id} className="text-black">
                    {c.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
              <input
                type="checkbox"
                checked={soloRapida}
                onChange={(e) => setSoloRapida(e.target.checked)}
                className="h-4 w-4 accent-emerald-600"
              />
              Solo rápida (≥50 kW)
            </label>
          </div>
          <p className="mt-2.5 text-xs text-slate-400">
            Toca el mapa para elegir el punto. Se muestran las electrolineras a{" "}
            <strong className="text-emerald-600 dark:text-emerald-400">
              {radioKm} km
            </strong>{" "}
            alrededor, ordenadas por cercanía.
          </p>
        </section>

        <div className="relative mt-4 h-72 overflow-hidden rounded-2xl shadow-sm ring-1 ring-black/5 dark:ring-white/10">
          <MapaElectrolineras
            items={filtradas}
            centro={centro}
            radioKm={radioKm}
            onPick={setCentro}
          />
        </div>

        {estado === "cargando" && (
          <p className="py-10 text-center text-sm text-slate-400">
            Buscando electrolineras…
          </p>
        )}
        {estado === "error" && (
          <p className="py-10 text-center text-sm text-red-600">
            No se pudieron cargar los puntos de recarga. Inténtalo de nuevo en un
            momento.
          </p>
        )}
        {estado === "ok" && filtradas.length === 0 && (
          <p className="py-10 text-center text-sm text-slate-400">
            No hay electrolineras a {radioKm} km con esos filtros. Prueba a
            ampliar el radio o mover el punto.
          </p>
        )}
        {estado === "ok" && filtradas.length > 0 && (
          <div className="mt-4">
            <p className="mb-2 text-xs text-slate-400">
              {filtradas.length}{" "}
              {filtradas.length === 1 ? "electrolinera" : "electrolineras"}
            </p>
            <ListaElectrolineras items={filtradas} />
          </div>
        )}

        <footer className="mt-8 text-center text-xs text-slate-400">
          Datos: Open Charge Map (CC BY 4.0). Precios orientativos cuando existen;
          confírmalos en la app del operador. La disponibilidad no está
          garantizada.
        </footer>
      </main>
    </div>
  );
}
