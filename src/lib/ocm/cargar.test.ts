import { describe, expect, it, vi } from "vitest";
import sample from "./__fixtures__/ocm-sample.json";
import { cargarElectrolineras } from "./cargar";
import { construirUrl } from "./cliente";

describe("construirUrl", () => {
  it("incluye lat/lon, distancia en km, país y la API key", () => {
    const url = construirUrl({ lat: 43.5, lon: -5.6, radioKm: 10 });
    expect(url).toContain("latitude=43.5");
    expect(url).toContain("longitude=-5.6");
    expect(url).toContain("distance=10");
    expect(url).toContain("distanceunit=KM");
    expect(url).toContain("countrycode=ES");
    expect(url).toMatch(/key=[^&]+/);
  });
});

describe("cargarElectrolineras", () => {
  it("pide a OCM y devuelve la lista normalizada y ordenada", async () => {
    const fetchMock = vi.fn(
      async () => new Response(JSON.stringify(sample), { status: 200 }),
    );
    const lista = await cargarElectrolineras({
      centro: { lat: 43.5, lon: -5.6 },
      radioKm: 5,
      fetchImpl: fetchMock,
    });
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(lista).toHaveLength(5);
    expect(lista[0].titulo).toBe("7 Avenida de El Llano");
  });

  it("lanza un error si OCM responde con un estado no OK", async () => {
    const fetchMock = vi.fn(async () => new Response("nope", { status: 403 }));
    await expect(
      cargarElectrolineras({
        centro: { lat: 0, lon: 0 },
        radioKm: 5,
        fetchImpl: fetchMock,
      }),
    ).rejects.toThrow();
  });
});
