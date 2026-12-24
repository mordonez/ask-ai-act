import { buildPlan } from "../rules/actionPlan";
import { recorrer } from "../rules/classify";
import { buildCsv } from "../rules/exportCsv";
import { NOMBRE_USO } from "../rules/questions";
import type { Respuesta, Respuestas } from "../rules/types";
import { borrar, cargar, guardar } from "./storage";
import { barra, etiquetaGlobal, inicio, pantalla, pie, resultado } from "./vistas";

/**
 * Une las vistas con el árbol: `recorrer()` dice qué toca y aquí solo se
 * pinta, se guarda la respuesta y se vuelve a preguntar. Tras corregir
 * una respuesta anterior se salta a la primera pregunta sin contestar.
 *
 * Cada pantalla entra en el historial del navegador. El «Atrás» de la
 * página lo usa cuando la pantalla anterior es la que toca, para que
 * coincida con el «atrás» del móvil.
 */

const INICIO = "inicio";
const RESULTADO = "resultado";

/** Lo que se guarda en cada entrada del historial: la pantalla y la que había antes. */
interface Estado {
  vista: string;
  previa?: string;
}

const app = document.getElementById("app") as HTMLElement;
const TITULO = document.title;
let respuestas: Respuestas = cargar();
let vista = INICIO;

/** La primera pregunta sin contestar o, si no queda ninguna, el resultado. */
function siguiente(): string {
  return recorrer(respuestas).actual?.clave ?? RESULTADO;
}

function pintar(enfocar = true) {
  const recorrido = recorrer(respuestas);
  const pasos = recorrido.actual ? [...recorrido.hechos, recorrido.actual] : recorrido.hechos;
  delete document.body.dataset.etiqueta;

  // Una vista que ya no existe (se cambió una respuesta anterior) lleva a la que toca.
  if (vista === RESULTADO && !recorrido.evaluacion) vista = siguiente();
  if (vista !== INICIO && vista !== RESULTADO && !pasos.some((p) => p.clave === vista)) vista = siguiente();

  if (vista === INICIO) {
    app.innerHTML = inicio(recorrido.hechos.length > 0);
  } else if (vista === RESULTADO && recorrido.evaluacion) {
    document.body.dataset.etiqueta = etiquetaGlobal(recorrido.evaluacion);
    app.innerHTML = resultado(recorrido, recorrido.evaluacion, respuestas);
  } else {
    const paso = pasos.find((p) => p.clave === vista);
    if (!paso) return;
    const marcados = [respuestas.usos, respuestas.usos_sensibles, respuestas["defensa/uso_civil"]].flatMap(
      (r) => r?.marcadas ?? [],
    );
    const usos = Object.keys(NOMBRE_USO).filter((u) => marcados.includes(u));
    app.innerHTML = pantalla(paso, respuestas[paso.clave], usos, {
      atras: pasos[0] !== paso,
      resultado: recorrido.evaluacion !== undefined,
    });
  }

  const titulo = app.querySelector("h1")?.textContent?.trim();
  document.title = vista === INICIO ? TITULO : `${titulo} | ask-ai-act`;
  if (!enfocar) return;
  window.scrollTo(0, 0);
  app.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
}

function ir(destino: string) {
  const previa = vista;
  vista = destino;
  pintar();
  history.pushState({ vista, previa } satisfies Estado, "");
}

function contestar(respuesta: Respuesta) {
  respuestas = { ...respuestas, [vista]: respuesta };
  guardar(respuestas);
  ir(siguiente());
}

function atras() {
  const claves = recorrer(respuestas).hechos.map((p) => p.clave);
  const i = claves.indexOf(vista);
  const destino = claves[(i === -1 ? claves.length : i) - 1] ?? INICIO;
  if ((history.state as Estado | null)?.previa === destino) history.back();
  else ir(destino);
}

function descargarCsv() {
  const { evaluacion } = recorrer(respuestas);
  if (!evaluacion) return;
  const url = URL.createObjectURL(new Blob([buildCsv(buildPlan(evaluacion))], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "plan-ley-de-ia.csv";
  a.click();
  URL.revokeObjectURL(url);
}

/** Con formato para Word o el correo, y sin él para el resto. */
async function copiarPapel(id: string, boton: HTMLButtonElement) {
  const texto = app.querySelector<HTMLElement>(`#papel-${id} .papel-texto`);
  if (!texto) return;
  const tipos = { "text/html": texto.innerHTML, "text/plain": texto.innerText };
  const partes = Object.entries(tipos).map(([tipo, valor]) => [tipo, new Blob([valor], { type: tipo })]);
  try {
    await navigator.clipboard.write([new ClipboardItem(Object.fromEntries(partes))]);
    boton.textContent = "Copiado";
  } catch {
    // Sin permiso para el portapapeles: se deja seleccionado para copiarlo a mano.
    getSelection()?.selectAllChildren(texto);
    boton.textContent = "Seleccionado: copiadlo con el teclado o el menú";
  }
}

function abrirPapel(id: string) {
  const papel = app.querySelector<HTMLDetailsElement>(`#papel-${id}`);
  if (!papel) return;
  papel.open = true;
  papel.scrollIntoView({ block: "start" });
  papel.querySelector("summary")?.focus({ preventScroll: true });
}

const ACCIONES: Record<string, () => void> = {
  empezar: () => ir(siguiente()),
  seguir: () => ir(siguiente()),
  atras,
  reiniciar: () => {
    respuestas = {};
    borrar();
    ir(INICIO);
  },
  imprimir: () => window.print(),
  csv: descargarCsv,
};

const marcadas = () => Array.from(app.querySelectorAll<HTMLInputElement>("input:checked"), (i) => i.value);

app.addEventListener("click", (e) => {
  const boton = (e.target as Element).closest("button");
  // El segundo clic de un doble clic caería en la pregunta siguiente y la contestaría sin leerla.
  if (!boton || e.detail > 1) return;
  const { accion, elige, varias, ir: destino, copiar, papel } = boton.dataset;
  if (accion === "reiniciar" && !boton.dataset.seguro) {
    boton.dataset.seguro = "si";
    boton.textContent = "Se borrarán vuestras respuestas. Pulsad otra vez para confirmar";
  } else if (accion) ACCIONES[accion]?.();
  else if (destino) ir(destino);
  else if (copiar) void copiarPapel(copiar, boton);
  else if (papel) abrirPapel(papel);
  else if (varias) contestar({ marcadas: marcadas(), duda: varias === "duda" });
  else if (elige !== undefined) contestar({ marcadas: elige ? [elige] : [], duda: elige === "" });
});

app.addEventListener("change", () => {
  const contenedor = app.querySelector(".barra");
  if (contenedor) contenedor.innerHTML = barra(marcadas().length, respuestas[vista]);
});

window.addEventListener("popstate", (e) => {
  vista = (e.state as Estado | null)?.vista ?? INICIO;
  pintar();
});

// En papel no se puede desplegar nada: se abre todo antes y se deja como estaba después.
let plegados: HTMLDetailsElement[] = [];
window.addEventListener("beforeprint", () => {
  plegados = Array.from(app.querySelectorAll<HTMLDetailsElement>("details:not([open])"));
  for (const d of plegados) d.open = true;
});
window.addEventListener("afterprint", () => {
  for (const d of plegados) d.open = false;
});

// Al recargar se sigue en la misma pantalla; al volver otro día, en el resultado si ya lo hay.
const estado = history.state as Estado | null;
vista = estado?.vista ?? (recorrer(respuestas).evaluacion ? RESULTADO : INICIO);
pintar(false);
history.replaceState({ ...estado, vista } satisfies Estado, "");
const enlaces = document.getElementById("pie");
if (enlaces) enlaces.innerHTML = pie();
