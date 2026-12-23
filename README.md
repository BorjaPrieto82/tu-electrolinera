# Tu Electrolinera

PWA estática que lista los **puntos de recarga para coche eléctrico** cercanos,
ordenados por cercanía, con su **potencia (kW)**, **conectores**, **operador** y
**disponibilidad** cuando el dato existe. Hermana de Tu Gasolina.

Sin precio comparable: la recarga eléctrica no tiene un feed público de tarifas,
así que el orden es por distancia y potencia, no por precio. Cuando OCM aporta un
coste orientativo, se muestra como tal.

## Stack

- **Next.js** (App Router) con **exportación estática** (`output: "export"`),
  alojada bajo `/electrolineras`. Sin servidor: Apache sirve los ficheros.
- **Tailwind v4**, tema claro/oscuro con persistencia.
- Datos del navegador via **Open Charge Map** (CORS).
- **Vitest** para la capa de datos.

## Datos y API key

Los puntos se piden a la API de Open Charge Map desde el navegador. OCM exige una
**API key gratuita** (https://openchargemap.org/site/develop/api). La clave vive
en `src/lib/ocm/cliente.ts`: es una clave **publica de cliente**, de solo lectura
y con limite de uso. Queda visible en el JS a proposito; no es un secreto. Si
clonas el repo, pon la tuya.

## Desarrollo

```bash
npm install --legacy-peer-deps
npm run dev      # http://localhost:3400/electrolineras
npm test         # tests de la capa de datos (OCM)
npm run build    # exportacion estatica a ./out
```

## Despliegue

`npm run build` genera `./out`. Sube el contenido a la carpeta `electrolineras/`
del hosting (p. ej. por FTP). El `basePath` ya apunta a `/electrolineras`.

## Creditos

Datos de puntos de recarga (c) colaboradores de **Open Charge Map**
(Creative Commons Attribution 4.0 International, CC BY 4.0).
