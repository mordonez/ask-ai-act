import { buildActionPlan } from "../rules/actionPlan";
import { classify } from "../rules/classify";
import { buildCsv } from "../rules/exportCsv";
import { APLICACION_ALTO_RIESGO } from "../rules/fechas";
import type { Role } from "../rules/questions";
import { ROLE_LABELS } from "../rules/questions";
import { GENERAL_RESOURCES } from "../rules/resources";
import type {
  Answer,
  Answers,
  ClassificationLabel,
  ClassificationResult,
  QuestionExamples,
  QuestionLink,
} from "../rules/types";
import { ALL_QUESTIONS } from "./preguntas";
import type { Paso, Tramo } from "./recorrido";
import { buildRecorrido } from "./recorrido";
import type { HistoryEntry } from "./storage";
import { addToHistory, clearProgress, loadHistory, loadProgress, saveProgress } from "./storage";

/**
 * Wizard mínimo: pinta la siguiente pregunta que `classify()` diga
 * que falta, hasta llegar a un resultado; luego pregunta el rol y
 * muestra el plan de acción. El progreso y el histórico de
 * evaluaciones se guardan en `localStorage` (ver `storage.ts`) — solo
 * en el navegador de quien lo usa, sin cuentas ni backend.
 *
 * A la izquierda queda el recorrido (`recorrido.ts`): cada respuesta
 * con su artículo, para que el resultado llegue ya justificado.
 */

const QUESTIONS_BY_ID = new Map(ALL_QUESTIONS.map((q) => [q.id, q]));

const LABEL_TEXT: Record<ClassificationLabel, string> = {
  fuera_de_ambito: "Fuera del ámbito del Reglamento",
  uso_prohibido: "Uso prohibido",
  alto_riesgo: "Sistema de alto riesgo",
  modelo_uso_general: "Modelo de IA de uso general (GPAI)",
  obligaciones_transparencia: "Obligaciones de transparencia",
  sin_obligaciones_especificas: "Sin obligaciones específicas identificadas",
  no_determinado: "No determinado",
};

/** Etiquetas que tienen algo que ganar preguntando el rol antes del plan de acción. */
const LABELS_THAT_NEED_ROLE: ClassificationLabel[] = ["alto_riesgo", "obligaciones_transparencia"];

const restored = loadProgress();
let answers: Answers = restored?.answers ?? {};
let role: Role | undefined = restored?.role;
let roleAsked = role !== undefined;
let resultSaved = false;
/** undefined = todavía no se ha preguntado; "" = se preguntó y se saltó. */
let companyName: string | undefined = restored?.companyName;

function resetAll() {
  answers = {};
  role = undefined;
  roleAsked = false;
  resultSaved = false;
  companyName = undefined;
  clearProgress();
}

function persist() {
  saveProgress({ answers, role, companyName });
}

/** Escapa texto libre antes de insertarlo en innerHTML — companyName lo escribe quien usa el wizard. */
function escapeHtml(value: string): string {
  const div = document.createElement("div");
  div.textContent = value;
  return div.innerHTML;
}

function downloadCsv(result: ClassificationResult, plan: ReturnType<typeof buildActionPlan>) {
  const csv = buildCsv(result, plan);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `ask-ai-act-${result.label}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

const ANSWER_TEXT: Record<Answer, string> = { si: "Sí", no: "No", no_se: "No lo sé" };

/** «art. 5.1.a» → «Art. 5.1.a»: para textos del árbol que aquí van solos, no a mitad de frase. */
function conMayuscula(texto: string): string {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function examplesHtml(examples: QuestionExamples | undefined): string {
  if (!examples) return "";
  const col = (title: string, items: string[]) =>
    items.length ? `<div><h3>${title}</h3><ul>${items.map((e) => `<li>${e}</li>`).join("")}</ul></div>` : "";
  return `<div class="ejemplos">${col("Responderías sí", examples.si)}${col("Responderías no", examples.no)}</div>`;
}

function linkHtml({ url, label }: QuestionLink): string {
  return `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}<span class="solo-lector"> (se abre en otra pestaña)</span></a>`;
}

function linksHtml(links: QuestionLink[] | undefined): string {
  if (!links || links.length === 0) return "";
  return `<ul class="consulta">${links.map((l) => `<li>${linkHtml(l)}</li>`).join("")}</ul>`;
}

const ESCRITORIO = window.matchMedia("(min-width: 60rem)");
ESCRITORIO.addEventListener("change", () => {
  const recorrido = document.querySelector<HTMLDetailsElement>(".recorrido");
  if (recorrido) recorrido.open = ESCRITORIO.matches;
});

function pasoHtml(paso: Paso): string {
  const clase = paso.respuesta === undefined ? "actual" : paso.esBase ? "base" : "";
  return `
    <li class="paso ${clase}"${paso.respuesta === undefined ? ' aria-current="step"' : ""}>
      <span>${paso.tema}</span>
      <span class="respuesta">${paso.respuesta ? ANSWER_TEXT[paso.respuesta] : "Ahora"}</span>
      <span class="ley">${conMayuscula(paso.legalRef)}${paso.esBase ? (paso.respuesta === "no_se" ? ", falta por aclarar" : ", base del resultado") : ""}</span>
    </li>
  `;
}

function recorridoHtml(tramos: Tramo[]): string {
  const respondidas = tramos.flatMap((t) => t.pasos).filter((p) => p.respuesta !== undefined).length;
  const actual = tramos.find((t) => t.estado === "actual");
  const cuenta = respondidas === 1 ? "1 respuesta" : `${respondidas} respuestas`;
  return `
    <details class="recorrido"${ESCRITORIO.matches ? " open" : ""}>
      <summary>Tu recorrido: ${cuenta}${actual ? `. Ahora, ${actual.nombre.toLowerCase()}` : ""}</summary>
      <h2 class="sujeto">${companyName ? escapeHtml(companyName) : "Tu recorrido"}</h2>
      ${tramos
        .map(
          (t) => `
            <section class="tramo ${t.estado}">
              <h3>${t.nombre}${t.estado === "pendiente" ? '<span class="solo-lector"> (pendiente)</span>' : ""}</h3>
              ${t.pasos.length ? `<ul>${t.pasos.map(pasoHtml).join("")}</ul>` : ""}
            </section>
          `,
        )
        .join("")}
    </details>
  `;
}

/**
 * Pinta una pantalla del expediente. Como se sustituye todo el
 * bloque, el foco se perdería en cada respuesta: se lleva al título
 * nuevo, que además hace que un lector de pantalla lo lea.
 */
function pintar(tramos: Tramo[], hojaHtml: string, resultado?: ClassificationLabel) {
  const app = document.getElementById("app");
  if (!app) return;
  const primeraCarga = app.childElementCount === 0;
  if (resultado) document.body.dataset.resultado = resultado;
  else delete document.body.dataset.resultado;
  app.innerHTML = `<div class="expediente">${recorridoHtml(tramos)}<div class="hoja">${hojaHtml}</div></div>`;
  if (primeraCarga) return;
  window.scrollTo(0, 0);
  app.querySelector<HTMLElement>(".hoja h2")?.focus({ preventScroll: true });
}

function reiniciar() {
  resetAll();
  render();
  window.scrollTo(0, 0);
}

function renderResources() {
  const container = document.getElementById("resources");
  if (!container) return;
  container.innerHTML = `
    <h2>Para profundizar</h2>
    <ul>${GENERAL_RESOURCES.map((l) => `<li>${linkHtml(l)}</li>`).join("")}</ul>
  `;
}

function renderHistory() {
  const container = document.getElementById("history");
  if (!container) return;

  const history = loadHistory();
  if (history.length === 0) {
    container.innerHTML = "";
    return;
  }

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString("es-ES", { day: "2-digit", month: "short", year: "numeric" });
    } catch {
      return iso;
    }
  };

  container.innerHTML = `
    <h2>Evaluaciones anteriores en este navegador</h2>
    <ul>
      ${history
        .map((entry) => {
          const label = LABEL_TEXT[entry.result.label];
          const title = entry.companyName ? `${escapeHtml(entry.companyName)}: ${label}` : label;
          return `<li><span>${title}</span><span class="fecha">${formatDate(entry.date)}</span></li>`;
        })
        .join("")}
    </ul>
  `;
}

function renderResult(result: ClassificationResult) {
  if (!resultSaved) {
    const entry: HistoryEntry = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      date: new Date().toISOString(),
      result,
      role,
      companyName: companyName || undefined,
    };
    addToHistory(entry);
    resultSaved = true;
    clearProgress();
    renderHistory();
  }

  const plan = buildActionPlan(result, role);
  const titulo = LABEL_TEXT[result.label];
  const itemsHtml = plan.items.length
    ? `<ul class="obligaciones">${plan.items.map((i) => `<li><span>${i.obligation}</span><span class="ley">${i.guide}</span></li>`).join("")}</ul>`
    : "";
  const rolHtml = LABELS_THAT_NEED_ROLE.includes(result.label)
    ? `<p>${role ? `Tu papel: ${ROLE_LABELS[role].split(" — ")[0]?.toLowerCase()}.` : "Sin un papel concreto, se listan juntas las obligaciones de quien ofrece el sistema y de quien lo usa."}</p>`
    : "";

  pintar(
    buildRecorrido({ answers, result }),
    `
      <div class="resultado">
        <h2 tabindex="-1">${titulo}</h2>
        ${result.summary === `${titulo}.` ? "" : `<p class="resumen">${result.summary}</p>`}
        ${result.legalRefs.length ? `<p class="ley">Base legal: ${result.legalRefs.join(", ")}</p>` : ""}
        <div class="plan">
          <h3>Qué hacer ahora</h3>
          <p>${plan.nextAction}</p>
          ${plan.deadlineNote ? `<p>${plan.deadlineNote}</p>` : ""}
          ${rolHtml}
          ${itemsHtml}
        </div>
        <div class="acciones">
          <button type="button" id="download-csv" class="principal">Descargar el plan en CSV</button>
          <button type="button" id="restart">Empezar otra evaluación</button>
        </div>
      </div>
    `,
    result.label,
  );
  document.getElementById("download-csv")?.addEventListener("click", () => {
    downloadCsv(result, plan);
  });
  document.getElementById("restart")?.addEventListener("click", reiniciar);
}

function renderRoleQuestion() {
  const options = Object.entries(ROLE_LABELS) as [Role, string][];
  pintar(
    buildRecorrido({ answers }),
    `
      <div class="pregunta">
        <h2 tabindex="-1">¿Qué papel tiene tu organización en este sistema?</h2>
        <p class="nota">El plan de acción cambia según el papel.</p>
        <div class="roles">
          ${options
            .map(([value, label]) => {
              const [nombre, descripcion] = label.split(" — ");
              return `<button type="button" data-role="${value}">${nombre}<span>${conMayuscula(descripcion ?? "")}</span></button>`;
            })
            .join("")}
          <button type="button" data-role="__skip__">No lo sé todavía</button>
        </div>
      </div>
    `,
  );

  document.querySelectorAll<HTMLButtonElement>("button[data-role]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const value = btn.dataset.role;
      role = value === "__skip__" ? undefined : (value as Role);
      roleAsked = true;
      persist();
      render();
    });
  });
}

/**
 * Contexto bajo el formulario de inicio. Los 6 resultados listados
 * son literalmente `ClassificationLabel` de `../rules/types` (no se
 * inventan categorías nuevas aquí) y cada carpeta lleva el color que
 * tomará la página con ese resultado. Las fechas de alto
 * riesgo salen de `../rules/fechas`, igual que las del plan.
 */
function introHtml(): string {
  return `
    <section class="resultados">
      <h2>Los seis resultados posibles</h2>
      <p>
        El Reglamento (UE) 2024/1689 clasifica cada sistema de IA según el
        riesgo que supone para la salud, la seguridad o los derechos de las
        personas, y asigna obligaciones distintas a cada nivel.
      </p>
      <ul>
        <li>
          <span class="muestra" style="--muestra: var(--verde)"></span>
          <h3>Fuera de ámbito</h3>
          <p>El Reglamento no te aplica (uso militar, investigación antes de salir al mercado, uso personal no profesional, o similar).</p>
        </li>
        <li>
          <span class="muestra" style="--muestra: var(--rosa)"></span>
          <h3>Uso prohibido (art. 5)</h3>
          <p>El sistema hace algo que la UE prohíbe: por ejemplo, puntuación social o manipulación subliminal que cause perjuicio.</p>
        </li>
        <li>
          <span class="muestra" style="--muestra: var(--rosa)"></span>
          <h3>Alto riesgo (Anexo I o Anexo III)</h3>
          <p>El grueso del Reglamento: obligaciones de gestión de riesgos, documentación técnica, supervisión humana y registro antes de salir al mercado. Aplica a ámbitos como empleo, crédito, educación, sanidad, biometría o justicia.</p>
        </li>
        <li>
          <span class="muestra" style="--muestra: var(--amarillo)"></span>
          <h3>Obligaciones de transparencia (art. 50)</h3>
          <p>El sistema no es de alto riesgo, pero interactúa con personas o genera contenido — y hay que decírselo a quien lo usa.</p>
        </li>
        <li>
          <span class="muestra" style="--muestra: var(--lila)"></span>
          <h3>Modelo de uso general (GPAI, capítulo V)</h3>
          <p>Vía aparte para quien desarrolla modelos de propósito general (no quien simplemente los usa), con obligaciones propias si además tiene riesgo sistémico.</p>
        </li>
        <li>
          <span class="muestra" style="--muestra: var(--verde)"></span>
          <h3>Sin obligaciones específicas</h3>
          <p>La mayoría de la IA en uso hoy cae aquí.</p>
        </li>
      </ul>
      <p>
        Esta herramienta no sustituye asesoría legal. Si a una pregunta le
        falta información para responder con seguridad, el resultado es «no se
        puede determinar todavía», nunca una clasificación inventada.
      </p>
      <p>
        La mayor parte del Reglamento ya se aplica desde el 2 de agosto de
        2026. Las obligaciones de alto riesgo llegan después: el
        ${APLICACION_ALTO_RIESGO.anexoIII} para los ámbitos del Anexo III y el
        ${APLICACION_ALTO_RIESGO.anexoI} para los productos ya regulados del
        Anexo I, como juguetes o productos sanitarios (art. 113, modificado
        por el Reglamento (UE) 2026/1744).
        ${linkHtml({ label: "Texto original de 2024 en EUR-Lex", url: "https://eur-lex.europa.eu/legal-content/ES/TXT/HTML/?uri=OJ:L_202401689" })} y ${linkHtml({ label: "modificación de 2026", url: "https://eur-lex.europa.eu/legal-content/ES/TXT/HTML/?uri=CELEX%3A32026R1744" })}.
      </p>
    </section>
  `;
}

function renderCompanyStep() {
  const app = document.getElementById("app");
  if (!app) return;

  delete document.body.dataset.resultado;
  app.innerHTML = `
    <div class="expediente inicio">
      <div class="inicio-texto">
        <h1>Averigua qué te exige el Reglamento europeo de IA</h1>
        <p>
          Responde sí, no o no lo sé sobre un sistema de IA de tu organización.
          Sabrás cómo se clasifica, qué artículo lo sustenta y qué tienes que
          hacer.
        </p>
      </div>
      <div class="hoja">
        <label class="campo" for="company-name">¿Qué sistema vas a evaluar?</label>
        <input type="text" id="company-name" aria-describedby="company-help" placeholder="Selección de personal, Mi Empresa S.L." maxlength="120" autocomplete="off" />
        <p class="nota" id="company-help">Es opcional y sirve para reconocer esta evaluación más adelante. Se guarda solo en tu navegador.</p>
        <div class="acciones">
          <button type="button" id="company-continue" class="principal">Empezar</button>
          <button type="button" id="company-skip">Empezar sin nombre</button>
        </div>
      </div>
    </div>
    ${introHtml()}
  `;

  const input = document.getElementById("company-name") as HTMLInputElement | null;
  input?.focus({ preventScroll: true });

  const submit = (value: string) => {
    companyName = value.trim();
    persist();
    render();
  };

  document.getElementById("company-continue")?.addEventListener("click", () => submit(input?.value ?? ""));
  document.getElementById("company-skip")?.addEventListener("click", () => submit(""));
  input?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") submit(input.value);
  });
}

function render() {
  const app = document.getElementById("app");
  if (!app) return;

  if (companyName === undefined && Object.keys(answers).length === 0) {
    renderCompanyStep();
    return;
  }

  const result = classify(answers);

  if (result.label !== "no_determinado") {
    if (LABELS_THAT_NEED_ROLE.includes(result.label) && !roleAsked) {
      renderRoleQuestion();
      return;
    }
    renderResult(result);
    return;
  }

  const nextId = result.missingQuestions?.[0];
  if (!nextId) {
    pintar(
      buildRecorrido({ answers, result }),
      `
        <div class="resultado">
          <h2 tabindex="-1">No se puede determinar todavía</h2>
          <p class="resumen">${result.summary}</p>
          ${result.legalRefs.length ? `<p class="ley">Falta por aclarar: ${result.legalRefs.join(", ")}</p>` : ""}
          <div class="acciones">
            <button type="button" id="restart">Empezar otra evaluación</button>
          </div>
        </div>
      `,
    );
    document.getElementById("restart")?.addEventListener("click", reiniciar);
    return;
  }

  const question = QUESTIONS_BY_ID.get(nextId);
  if (!question) {
    app.innerHTML = `<p>Error: no se encontró la siguiente pregunta (${nextId}).</p>`;
    return;
  }

  pintar(
    buildRecorrido({ answers, actual: question.id }),
    `
      <div class="pregunta">
        <p class="ley">${conMayuscula(question.legalRef)}</p>
        <h2 tabindex="-1">${question.text}</h2>
        ${examplesHtml(question.examples)}
        <div class="respuestas">
          ${(Object.keys(ANSWER_TEXT) as Answer[]).map((a) => `<button type="button" data-answer="${a}">${ANSWER_TEXT[a]}</button>`).join("")}
        </div>
        ${linksHtml(question.links)}
      </div>
    `,
  );

  app.querySelectorAll<HTMLButtonElement>("button[data-answer]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const answer = btn.dataset.answer as Answer;
      answers = { ...answers, [question.id]: answer };
      persist();
      render();
    });
  });
}

render();
renderHistory();
renderResources();
