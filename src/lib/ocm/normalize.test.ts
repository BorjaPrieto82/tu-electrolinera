import { describe, expect, it } from "vitest";
import sample from "./__fixtures__/ocm-sample.json";
import { normalizarLista } from "./normalize";
import type { OcmPoi } from "./types";

const pois = sample as unknown as OcmPoi[];

describe("normalizarLista", () => {
  it("convierte todos los POIs con ubicación", () => {
    expect(normalizarLista(pois)).toHaveLength(5);
  });

  it("ordena por distancia ascendente", () => {
    const d = normalizarLista(pois).map((e) => e.distanciaKm ?? Infinity);
    expect(d).toEqual([...d].sort((a, b) => a - b));
  });

  it("mapea los campos clave del punto más cercano", () => {
    const [primera] = normalizarLista(pois);
    expect(primera.titulo).toBe("7 Avenida de El Llano");
    expect(primera.operador).toBe("EDP");
    expect(primera.municipio).toBe("Gijón/Xixón");
    expect(primera.distanciaKm).toBeCloseTo(0.3, 1);
    expect(primera.operativo).toBe(true);
    expect(primera.coste).toContain("0,42");
    expect(primera.conectores[0].tipo).toContain("Type 2");
    expect(primera.conectores[0].potenciaKw).toBe(7.4);
    expect(primera.conectores[0].corriente).toBe("AC");
    expect(primera.potenciaMaxKw).toBe(7.4);
    expect(primera.rapida).toBe(false);
  });

  it("marca como rápida una estación con ≥50 kW en DC", () => {
    const lista = normalizarLista(pois);
    const rapidas = lista.filter((e) => e.rapida);
    expect(rapidas.length).toBeGreaterThan(0);
    expect(rapidas.every((e) => (e.potenciaMaxKw ?? 0) >= 50)).toBe(true);
    const ccs = rapidas[0].conectores.find((c) => (c.potenciaKw ?? 0) >= 50);
    expect(ccs?.corriente).toBe("DC");
  });
});
