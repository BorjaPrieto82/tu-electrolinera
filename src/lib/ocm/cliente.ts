import type { OcmPoi } from "./types";

const BASE = "https://api.openchargemap.io/v3/poi/";

/**
 * Clave pública de cliente de Open Charge Map: solo lectura y con límite de
 * uso. Es visible a propósito en el cliente (es una app estática); no es un
 * secreto. Consíguete la tuya en https://openchargemap.org/site/develop/api
 */
export const OCM_KEY = "07b86995-6138-4770-bab6-32d6bbd7ea16";

export interface ConsultaOcm {
  lat: number;
  lon: number;
  radioKm: number;
  maxResults?: number;
  fetchImpl?: typeof fetch;
}

export function construirUrl({
  lat,
  lon,
  radioKm,
  maxResults = 100,
}: ConsultaOcm): string {
  const q = new URLSearchParams({
    output: "json",
    countrycode: "ES",
    latitude: String(lat),
    longitude: String(lon),
    distance: String(radioKm),
    distanceunit: "KM",
    maxresults: String(maxResults),
    key: OCM_KEY,
  });
  return `${BASE}?${q.toString()}`;
}

/** Consulta los puntos de recarga de OCM alrededor de un punto. */
export async function buscarPOIs(consulta: ConsultaOcm): Promise<OcmPoi[]> {
  const f = consulta.fetchImpl ?? fetch;
  const res = await f(construirUrl(consulta));
  if (!res.ok) throw new Error(`OCM respondió ${res.status}`);
  const data = await res.json();
  return Array.isArray(data) ? (data as OcmPoi[]) : [];
}
