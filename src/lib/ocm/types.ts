/**
 * Tipos de la API de Open Charge Map (OCM) — solo los campos que usamos —
 * y el modelo propio ya normalizado para la UI.
 * Docs: https://openchargemap.org/site/develop/api
 */

export interface OcmReference {
  ID: number;
  Title: string | null;
}

export interface OcmConnection {
  ID: number;
  ConnectionType: OcmReference | null;
  StatusType: (OcmReference & { IsOperational?: boolean | null }) | null;
  Level: (OcmReference & { IsFastChargeCapable?: boolean | null }) | null;
  PowerKW: number | null;
  CurrentType: OcmReference | null;
  Quantity: number | null;
}

export interface OcmAddressInfo {
  Title: string | null;
  AddressLine1: string | null;
  Town: string | null;
  StateOrProvince: string | null;
  Latitude: number;
  Longitude: number;
  Distance: number | null;
}

export interface OcmPoi {
  ID: number;
  OperatorInfo: OcmReference | null;
  UsageType: OcmReference | null;
  StatusType: (OcmReference & { IsOperational?: boolean | null }) | null;
  UsageCost: string | null;
  AddressInfo: OcmAddressInfo | null;
  Connections: OcmConnection[] | null;
  NumberOfPoints: number | null;
}

/** Un conector normalizado (tipo de enchufe + potencia). */
export interface Conector {
  tipo: string;
  potenciaKw: number | null;
  corriente: "AC" | "DC" | null;
  cantidad: number;
  operativo: boolean | null;
}

/** Una electrolinera lista para pintar en la UI. */
export interface Electrolinera {
  id: number;
  titulo: string;
  direccion: string | null;
  municipio: string | null;
  lat: number;
  lon: number;
  distanciaKm: number | null;
  operador: string | null;
  acceso: string | null;
  operativo: boolean | null;
  coste: string | null;
  conectores: Conector[];
  potenciaMaxKw: number | null;
  rapida: boolean;
}
