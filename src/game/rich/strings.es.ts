import type { RichStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;

export const es: RichStrings = {
  tide,
  title: "Residentes más ricos",
  intro:
    "Todos los residentes de AquaTerra World, ordenados por patrimonio neto en Tide. En vivo desde el registro de la ciudad: aquí nada es una estimación.",
  formula: "Patrimonio neto = TIDE en la cartera + terrenos al precio pagado + dinero invertido en edificios + transporte comprado (estaciones, puertos, aeropuertos, carreteras) + depósito bancario − deuda bancaria pendiente.",
  rank: "#",
  resident: "Residente",
  worth: "Patrimonio neto",
  tide_: "TIDE",
  land: "Terreno",
  buildings: "Edificios",
  bank: "Banco",
  unnamed: "Residente sin nombre",
  founder: "Fundador",
  plots: (k) => `${n(k)} ${k === 1 ? "parcela" : "parcelas"}`,
  houses: (k) => `${n(k)} construidos`,
  debt: (v) => `deuda ${tide(v)}`,
  transport: (v, n) => `transporte ${tide(v)} · ${n} ${n === 1 ? "línea" : "líneas"}`,
  deposit: (v) => `depósito ${tide(v)}`,
  total: (k) => `${n(k)} ${k === 1 ? "residente" : "residentes"} con propiedades`,
  updated: (at) => `Actualizado: ${new Date(at).toLocaleString("es", { dateStyle: "medium", timeStyle: "short" })}`,
  empty: "Nadie posee nada todavía. Sé el primero.",
  error: "El registro no responde ahora. Inténtalo de nuevo en un minuto.",
  retry: "Reintentar",
  join: "Hazte residente",
  join2: "Regístrate con tu correo, recibe 1,000 TIDE y compra tu primera parcela.",
  world: "Abrir el mundo",
  back: "Volver al mundo",
};
