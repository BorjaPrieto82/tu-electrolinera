import type { Conector, Electrolinera, OcmConnection, OcmPoi } from "./types";

function corrienteSimple(title: string | null | undefined): "AC" | "DC" | null {
  if (!title) return null;
  return title.trim().toUpperCase().startsWith("DC") ? "DC" : "AC";
}

function operativoDe(
  status: { Title: string | null; IsOperational?: boolean | null } | null,
): boolean | null {
  if (!status) return null;
  if (typeof status.IsOperational === "boolean") return status.IsOperational;
  if (status.Title) return status.Title === "Operational";
  return null;
}

function normConector(c: OcmConnection): Conector {
  return {
    tipo: c.ConnectionType?.Title ?? "Conector desconocido",
    potenciaKw: typeof c.PowerKW === "number" ? c.PowerKW : null,
    corriente: corrienteSimple(c.CurrentType?.Title),
    cantidad: typeof c.Quantity === "number" && c.Quantity > 0 ? c.Quantity : 1,
    operativo: operativoDe(c.StatusType),
  };
}

/** Convierte un POI de OCM en una electrolinera, o null si le falta ubicación. */
export function normalizar(poi: OcmPoi): Electrolinera | null {
  const ai = poi.AddressInfo;
  if (!ai || typeof ai.Latitude !== "number" || typeof ai.Longitude !== "number") {
    return null;
  }

  const conectores = (poi.Connections ?? []).map(normConector);
  const potencias = conectores
    .map((c) => c.potenciaKw)
    .filter((p): p is number => typeof p === "number");
  const potenciaMaxKw = potencias.length ? Math.max(...potencias) : null;

  return {
    id: poi.ID,
    titulo: ai.Title ?? ai.AddressLine1 ?? "Punto de recarga",
    direccion: ai.AddressLine1 ?? null,
    municipio: ai.Town ?? null,
    lat: ai.Latitude,
    lon: ai.Longitude,
    distanciaKm:
      typeof ai.Distance === "number" ? Math.round(ai.Distance * 10) / 10 : null,
    operador: poi.OperatorInfo?.Title ?? null,
    acceso: poi.UsageType?.Title ?? null,
    operativo: operativoDe(poi.StatusType),
    coste: poi.UsageCost?.trim() || null,
    conectores,
    potenciaMaxKw,
    rapida: potenciaMaxKw != null && potenciaMaxKw >= 50,
  };
}

/** Normaliza una lista de POIs, descarta los inválidos y ordena por cercanía. */
export function normalizarLista(pois: OcmPoi[]): Electrolinera[] {
  return pois
    .map(normalizar)
    .filter((e): e is Electrolinera => e !== null)
    .sort((a, b) => (a.distanciaKm ?? Infinity) - (b.distanciaKm ?? Infinity));
}
