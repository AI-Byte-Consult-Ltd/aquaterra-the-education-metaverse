import type { StorageError } from "./api";
import type { StorageStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");

export const es: StorageStrings = {
  n,
  tab: "Depósito",
  intro: (free, fee, wh) => `Tu almacén guarda gratis ${n(free)} unidades. Por encima, la ciudad cobra alquiler: ${fee} TIDE al día por cada 1,000 unidades de más. Cada depósito añade ${n(wh)} unidades. Vende, envía o usa en la construcción lo que no necesites.`,
  used: (u, s) => `${n(u)} / ${n(s)} unidades`,
  rent: (r) => (r > 0 ? `Alquiler actual: ${n(r)} TIDE al día` : "Sin alquiler: todo cabe"),
  over: (u) => `${n(u)} unidades por encima de tu espacio`,
  warehouses: (k, max) => `Depósitos: ${k} / ${max}`,
  build: (p) => `Construir un depósito · ${n(p)} TIDE`,
  paid: (t, g) => `Alquiler pagado hasta ahora: ${n(t)} TIDE${g > 0 ? ` + productos por valor de ${g.toFixed(1)} TIDE` : ""}`,
  shortNote: "Cuando el TIDE libre no alcanza para el alquiler, el resto se paga con productos de tu mayor existencia (van al almacén del Estado).",
  goods: "En tu almacén",
  empty: "Tu almacén está vacío.",
  signIn: "Inicia sesión para ver tu almacén",
  built: "Depósito construido: más espacio.",
  errors: {
    session: "Vuelve a iniciar sesión.",
    limit: "Ya tienes el máximo de depósitos.",
    insufficient: "No tienes suficiente TIDE libre.",
    action: "No ha funcionado.",
    network: "Sin conexión con la ciudad. Inténtalo de nuevo.",
  } as Record<StorageError, string>,
};
