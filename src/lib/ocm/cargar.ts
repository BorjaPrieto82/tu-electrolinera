import { buscarPOIs } from "./cliente";
import { normalizarLista } from "./normalize";
import type { Electrolinera } from "./types";

export interface CargarArgs {
  centro: { lat: number; lon: number };
  radioKm: number;
  fetchImpl?: typeof fetch;
}

/** Carga las electrolineras cercanas a un punto, ya normalizadas y ordenadas. */
export async function cargarElectrolineras({
  centro,
  radioKm,
  fetchImpl,
}: CargarArgs): Promise<Electrolinera[]> {
  const pois = await buscarPOIs({
    lat: centro.lat,
    lon: centro.lon,
    radioKm,
    fetchImpl,
  });
  return normalizarLista(pois);
}
