import { buildPlan, esPorUsarla, otrasNormas, type Plan, type Tarea } from "../rules/actionPlan";
import { type Evaluacion, REF_CAMBIO, type Recorrido } from "../rules/classify";
import { type Bloque, DOCUMENTO_DE_TAREA, type Documento, documentos } from "../rules/documentos";
import { REVISION } from "../rules/fechas";
import { NOMBRE_USO } from "../rules/questions";
import { enlaceLegal, RECURSOS } from "../rules/resources";
import type { Etiqueta, Papel, Paso, Respuesta, Respuestas, Resultado } from "../rules/types";

/**
 * Cada pantalla como texto HTML. Todo sale de textos fijos del repo:
 * no hay ningún campo donde se escriba, así que nada que escapar.
 */

export const ETIQUETAS: Record<Etiqueta, { nombre: string; explica: string }> = {
  uso_prohibido: { nombre: "Prohibido", explica: "No se puede usar así en la Unión Europea." },
  alto_riesgo: { nombre: "Alto riesgo", explica: "Se puede usar, con muchas más exigencias." },
  modelo_uso_general: {
    nombre: "Modelo de uso general",
    explica: "Quien publica un modelo así tiene obligaciones propias.",
  },
  no_determinado: { nombre: "Falta aclararlo", explica: "Con lo que sabemos, no se puede concluir todavía." },
  exencion_justificada: {
    nombre: "Alto riesgo descartado",
    explica: "No es de alto riesgo, pero tenéis que justificarlo por escrito y registrarlo.",
  },
  obligaciones_transparencia: {
    nombre: "Hay que avisar",
    explica: "No es de alto riesgo, pero la gente tiene que saber que hay una IA.",
  },
  sin_obligaciones_especificas: {
    nombre: "Solo lo básico",
    explica: "La ley no pone exigencias especiales a este uso.",
  },
  fuera_de_ambito: { nombre: "No le afecta", explica: "Queda fuera del Reglamento." },
};

const PAPELES: Record<Papel, string> = {
  proveedor: "la creáis u ofrecéis («proveedor»)",
  responsable: "la usáis («responsable del despliegue»)",
  importador: "la importáis («importador»)",
  distribuidor: "la revendéis («distribuidor»)",
  representante: "representáis al fabricante («representante autorizado»)",
};

const NOMBRES = Object.fromEntries(Object.entries(ETIQUETAS).map(([id, e]) => [id, e.nombre])) as Record<
  Etiqueta,
  string
>;

/** De más a menos grave: la primera que aparezca da el color y el titular. */
const GRAVEDAD: Etiqueta[] = [
  "uso_prohibido",
  "alto_riesgo",
  "modelo_uso_general",
  "no_determinado",
  "exencion_justificada",
  "obligaciones_transparencia",
  "sin_obligaciones_especificas",
  "fuera_de_ambito",
];

export function etiquetaGlobal({ resultados, pendientes }: Evaluacion): Etiqueta {
  const presentes = new Set(resultados.map((r) => r.etiqueta));
  if (pendientes.length > 0) presentes.add("no_determinado");
  return GRAVEDAD.find((e) => presentes.has(e)) ?? "fuera_de_ambito";
}

const TITULARES: Record<Etiqueta, string> = {
  uso_prohibido: "Hay algo que tenéis que parar",
  alto_riesgo: "Tenéis IA de alto riesgo",
  modelo_uso_general: "Publicar vuestro modelo tiene obligaciones propias",
  no_determinado: "Casi está: falta aclarar algo",
  exencion_justificada: "No es de alto riesgo, pero hay que justificarlo",
  obligaciones_transparencia: "Os toca avisar de que hay una IA",
  sin_obligaciones_especificas: "Tranquilidad: solo os toca lo básico",
  fuera_de_ambito: "Ahora mismo, esta ley no os pide nada",
};

const cosas = (n: number) => (n === 1 ? "una cosa" : `${n} cosas`);

export function titular(evaluacion: Evaluacion, plan: Plan): { titulo: string; resumen: string } {
  const partes: string[] = [];
  if (plan.ahora.length) partes.push(`${cosas(plan.ahora.length)} que hacer ya`);
  if (plan.despues.length)
    partes.push(`${cosas(plan.despues.length)} con fecha a partir de ${plan.despues[0]?.desde.slice(-4)}`);
  if (plan.pendientes.length) partes.push(`${cosas(plan.pendientes.length)} por aclarar`);
  const lista = partes.length > 1 ? `${partes.slice(0, -1).join(", ")} y ${partes.at(-1)}` : partes[0];
  const etiqueta = etiquetaGlobal(evaluacion);
  // Un intermediario o un modelo de una sola tarea pueden no tener ni lo básico.
  const sinNada = etiqueta === "sin_obligaciones_especificas" && !lista;
  return {
    titulo: TITULARES[sinNada ? "fuera_de_ambito" : etiqueta],
    resumen: lista ? `Tenéis ${lista}.` : "Si cambia lo que hacéis con la IA, volved a pasar por aquí.",
  };
}

function enlace(url: string, texto: string, clase = ""): string {
  return `<a${clase && ` class="${clase}"`} href="${url}" target="_blank" rel="noopener noreferrer">${texto}<span class="solo-lector"> (se abre en otra pestaña)</span></a>`;
}

const ley = (ref: string) => enlace(enlaceLegal(ref), ref.charAt(0).toUpperCase() + ref.slice(1), "ley");

/* ---------- Inicio ---------- */

export function inicio(aMedias: boolean): string {
  return `
    <div class="inicio">
      <div class="inicio-texto">
        <h1 tabindex="-1">¿Cómo afecta la ley europea de IA a tu empresa?</h1>
        <p>Cuéntanos para qué usáis la IA. Te decimos qué tenéis que hacer y para cuándo, y te damos los papeles ya escritos.</p>
        <div class="acciones">
          ${
            aMedias
              ? '<button type="button" class="principal" data-accion="seguir">Seguir donde lo dejé</button><button type="button" data-accion="reiniciar">Empezar de cero</button>'
              : '<button type="button" class="principal" data-accion="empezar">Empezar</button>'
          }
        </div>
        <ul class="promesas">
          <li>Si solo usáis ChatGPT o parecidos, son cinco preguntas.</li>
          <li>Gratis y sin registro. Tus respuestas no salen de este navegador.</li>
          <li>Con los cambios de la ley de julio de 2026.</li>
          <li>Si no sabes algo, dilo: te diremos a quién preguntar.</li>
        </ul>
      </div>
      <div class="hoja muestra-plan" aria-hidden="true">
        <p class="muestra-titulo">Así será tu resultado</p>
        <ul class="usos">
          <li class="uso"><span class="carpeta" data-etiqueta="sin_obligaciones_especificas"></span><div>Escribir correos con ChatGPT<br><strong>Solo lo básico</strong></div></li>
          <li class="uso"><span class="carpeta" data-etiqueta="obligaciones_transparencia"></span><div>Nuestro propio chatbot<br><strong>Hay que avisar</strong></div></li>
          <li class="uso"><span class="carpeta" data-etiqueta="alto_riesgo"></span><div>Filtrar currículos<br><strong>Alto riesgo</strong></div></li>
        </ul>
        <p class="muestra-titulo">Y te llevas, listo para copiar</p>
        <ul class="muestra-papeles">
          <li>Guía de IA para el equipo</li>
          <li>Aviso para tu chatbot</li>
          <li>Correo para tu proveedor</li>
        </ul>
      </div>
    </div>
  `;
}

/* ---------- Preguntas ---------- */

const FASES = ["Vuestros usos", "Los detalles", "Señales de alarma", "Resultado"];

export function fase({ clave, uso }: Paso): number {
  if (clave === "usos" || clave === "usos_sensibles") return 0;
  return uso ? 1 : 2;
}

function progreso(paso: Paso, usos: string[]): string {
  const actual = fase(paso);
  const donde =
    paso.uso && usos.length > 1 ? `${FASES[1]}, uso ${usos.indexOf(paso.uso) + 1} de ${usos.length}` : FASES[actual];
  return `
    <div class="progreso">
      <p id="fase">${donde}</p>
      <ol aria-hidden="true">${FASES.map((_, i) => `<li${i <= actual ? ' class="hecha"' : ""}></li>`).join("")}</ol>
    </div>
  `;
}

export function pantalla(
  paso: Paso,
  previa: Respuesta | undefined,
  usos: string[],
  hay: { atras: boolean; resultado: boolean },
): string {
  const { pregunta, uso } = paso;
  const varias = pregunta.tipo === "varias";
  const marcada = (id: string) => previa?.marcadas.includes(id) ?? false;
  const contenido = (texto: string, ejemplo?: string) =>
    `<span class="opcion-texto">${texto}${ejemplo ? `<small>${ejemplo}</small>` : ""}</span>`;

  const opciones = varias
    ? pregunta.opciones
        .map(
          (o) =>
            `<label class="opcion"><input type="checkbox" name="opcion" value="${o.id}"${marcada(o.id) ? " checked" : ""} />${contenido(o.texto, o.ejemplo)}</label>`,
        )
        .join("")
    : [
        ...pregunta.opciones.map(
          (o) =>
            `<button type="button" class="opcion" data-elige="${o.id}"${marcada(o.id) ? ' aria-current="true"' : ""}>${contenido(o.texto, o.ejemplo)}</button>`,
        ),
        `<button type="button" class="opcion" data-elige=""${previa?.duda ? ' aria-current="true"' : ""}>${contenido("No estoy seguro", "Lo apuntamos y seguimos")}</button>`,
      ].join("");

  return `
    ${progreso(paso, usos)}
    <div class="hoja pregunta">
      ${hay.atras ? '<button type="button" class="enlace" data-accion="atras">Atrás</button>' : ""}
      ${hay.resultado ? '<button type="button" class="enlace" data-accion="seguir">Volver al resultado sin cambiar</button>' : ""}
      <h1 tabindex="-1" id="titulo" aria-describedby="fase">${uso ? `<span class="sobre">${NOMBRE_USO[uso] ?? uso}</span> ` : ""}${pregunta.texto}</h1>
      ${pregunta.ayuda ? `<p class="nota" id="ayuda">${pregunta.ayuda}</p>` : ""}
      <div class="opciones" role="group" aria-labelledby="titulo"${pregunta.ayuda ? ' aria-describedby="ayuda"' : ""}>${opciones}</div>
      <details class="porque">
        <summary>¿Por qué lo preguntamos?</summary>
        <p>${pregunta.porque} ${ley(pregunta.ref)}</p>
      </details>
      ${varias ? `<div class="barra">${barra(previa?.marcadas.length ?? 0, previa)}</div>` : ""}
    </div>
  `;
}

/**
 * Los botones cambian según haya algo marcado: sin marcas no hay
 * «Continuar» que induzca a pasar de largo. Al volver a una pregunta,
 * se señala el que se pulsó, para que una duda no se borre sin querer.
 */
export function barra(marcadas: number, previa?: Respuesta): string {
  const boton = (accion: "fin" | "duda", texto: string, clase = "") => {
    const elegido = previa && previa.duda === (accion === "duda") ? ' aria-current="true"' : "";
    return `<button type="button"${clase} data-varias="${accion}"${elegido}>${texto}</button>`;
  };
  return marcadas > 0
    ? boton("fin", "Continuar", ' class="principal"') + boton("duda", "Del resto no estoy seguro")
    : boton("fin", "Ninguna de estas") + boton("duda", "No estoy seguro");
}

/* ---------- Resultado ---------- */

function usoHtml(r: Resultado): string {
  const { nombre, explica } = ETIQUETAS[r.etiqueta];
  const papel = r.papeles.length ? `<li>Vuestro papel: ${r.papeles.map((p) => PAPELES[p]).join(" y ")}.</li>` : "";
  const cambio = r.razones.find((z) => z.ref === REF_CAMBIO);
  const razones = r.razones
    .filter((z) => z !== cambio)
    .map((z) => `<li>${z.texto}. ${ley(z.ref)}</li>`)
    .join("");
  return `
    <li class="uso">
      <span class="carpeta" data-etiqueta="${r.etiqueta}"></span>
      <div>
        <h3>${r.nombre}</h3>
        <p><strong>${nombre}.</strong> ${explica}</p>
        ${cambio ? `<p class="aviso">${cambio.texto}. ${ley(cambio.ref)}</p>` : ""}
        ${papel || razones ? `<details><summary>Por qué</summary><ul class="razones">${razones}${papel}</ul></details>` : ""}
      </div>
    </li>
  `;
}

function tareaHtml(t: Tarea, variosUsos: boolean, papeles: Documento[]): string {
  const papel = papeles.find((d) => d.id === DOCUMENTO_DE_TAREA[t.id]);
  return `
    <li class="tarea">
      <h3>${t.titulo}</h3>
      <p>${t.como}</p>
      ${t.plazo === "modelo_duda" ? `<p><strong>Desde cuándo:</strong> ${t.desde.charAt(0).toLowerCase()}${t.desde.slice(1)}.</p>` : ""}
      ${papel ? `<button type="button" class="enlace" data-papel="${papel.id}">Ver el texto ya escrito<span class="solo-lector">: ${papel.titulo}</span></button>` : ""}
      <p class="pie-tarea">${ley(t.ref)}${variosUsos ? `<span>${t.usos.join(" · ")}</span>` : ""}</p>
    </li>
  `;
}

function bloqueHtml(b: Bloque): string {
  if (b.tipo === "h") return `<h4>${b.texto}</h4>`;
  if (b.tipo === "p") return `<p>${b.texto}</p>`;
  if (b.tipo === "lista") return `<ul>${b.items.map((i) => `<li>${i}</li>`).join("")}</ul>`;
  const fila = (celdas: string[], etiqueta: "th" | "td") =>
    `<tr>${celdas.map((c) => `<${etiqueta}>${c}</${etiqueta}>`).join("")}</tr>`;
  return `<div class="tabla" tabindex="0" role="group" aria-label="Tabla"><table><thead>${fila(b.cabecera, "th")}</thead><tbody>${b.filas.map((f) => fila(f, "td")).join("")}</tbody></table></div>`;
}

function papelHtml(d: Documento): string {
  return `
    <li>
      <details class="papel" id="papel-${d.id}">
        <summary>${d.titulo}</summary>
        <p class="nota">${d.para}${d.ref ? ` ${ley(d.ref)}` : ""}</p>
        <div class="papel-texto">${d.bloques.map(bloqueHtml).join("")}</div>
        <button type="button" data-copiar="${d.id}">Copiar el texto<span class="solo-lector">: ${d.titulo}</span></button>
      </details>
    </li>
  `;
}

function respuestaEnTexto(paso: Paso, respuesta: Respuesta | undefined): string {
  if (!respuesta) return "";
  const textos = paso.pregunta.opciones.filter((o) => respuesta.marcadas.includes(o.id)).map((o) => o.texto);
  if (respuesta.duda) textos.push(textos.length ? "Del resto, no estoy seguro" : "No estoy seguro");
  return textos.join(" · ") || "Ninguna de estas";
}

export function resultado(recorrido: Recorrido, evaluacion: Evaluacion, respuestas: Respuestas): string {
  const plan = buildPlan(evaluacion);
  const { titulo, resumen } = titular(evaluacion, plan);
  const variosUsos = evaluacion.resultados.length > 1;
  const normas = otrasNormas(evaluacion);
  const papeles = documentos(evaluacion, { nombres: NOMBRES, revision: REVISION });
  const lista = (tareas: Tarea[]) => tareas.map((t) => tareaHtml(t, variosUsos, papeles)).join("");
  const fechas = [...new Set(plan.despues.map((t) => t.desde))];

  return `
    <div class="hoja resultado">
      <p class="solo-papel">Hecho el ${new Date().toLocaleDateString("es-ES", { dateStyle: "long" })} en aiact.miguelordonez.com. Piloto, no es asesoramiento legal.</p>
      <h1 tabindex="-1">${titulo}</h1>
      <p class="resumen">${resumen}</p>

      ${
        plan.ahora.length
          ? `<section><h2>Qué hacer ahora</h2><p class="nota">${plan.ahora.some((t) => t.plazo === "modelo_duda") ? "Ya es obligatorio, salvo donde se indica otra fecha." : "Ya es obligatorio."}${plan.ahora.length > 1 ? " Empezad por la primera." : ""}</p><ol class="tareas">${lista(plan.ahora)}</ol></section>`
          : ""
      }

      ${
        papeles.length
          ? `<section><h2>Vuestros papeles, ya escritos</h2><p class="nota">Salen de vuestras respuestas. Copiadlos, rellenad lo que va entre [corchetes] y listo.</p><ul class="papeles">${papeles.map(papelHtml).join("")}</ul></section>`
          : ""
      }

      ${
        evaluacion.resultados.length
          ? `<section><h2>Vuestros usos, uno a uno</h2><ul class="usos">${evaluacion.resultados.map(usoHtml).join("")}</ul></section>`
          : ""
      }

      ${
        plan.pendientes.length
          ? `<section><h2>Por aclarar</h2><p class="nota">Preguntadlo y volved: puede cambiar el resultado.</p><ul class="tareas">${plan.pendientes
              .map(
                (p) => `
                  <li class="tarea">
                    <h3>${p.texto}</h3>
                    <p>${p.usoNombre ? `Sobre «${p.usoNombre}». ` : ""}Puede saberlo: ${p.consultar.charAt(0).toLowerCase()}${p.consultar.slice(1)}</p>
                    <button type="button" class="enlace" data-ir="${p.clave}">Contestar ahora<span class="solo-lector">: ${p.texto}</span></button>
                  </li>`,
              )
              .join("")}</ul></section>`
          : ""
      }

      ${fechas.map((fecha) => conFecha(fecha, plan.despues, lista)).join("")}

      ${plan.consejos.length ? `<section><h2>Además, os conviene</h2><ul class="tareas">${lista(plan.consejos)}</ul></section>` : ""}

      ${
        normas.length
          ? `<section><h2>Otras leyes que os pueden tocar</h2><p class="nota">Aquí no las evaluamos.</p><ul class="normas">${normas
              .map((n) => `<li><strong>${n.tema}.</strong> ${n.texto}</li>`)
              .join("")}</ul></section>`
          : ""
      }

      <section class="guardar">
        <h2>Guardadlo o compartidlo</h2>
        <div class="acciones">
          <button type="button" class="principal" data-accion="imprimir">Imprimir o guardar en PDF</button>
          <button type="button" data-accion="csv">Descargar para Excel</button>
        </div>
      </section>

      <section class="ayuda-humana">
        <p>¿Necesitáis ayuda con esto? ${enlace("https://buencontexto.com", "Escribid a Buen Contexto")}, el estudio que ha hecho esta herramienta.</p>
      </section>

      <section>
        <details class="plegado">
          <summary>Revisar o cambiar vuestras respuestas</summary>
          <ul class="respuestas">${recorrido.hechos
            .map(
              (p) => `
                <li>
                  <span>${p.uso ? `${NOMBRE_USO[p.uso]}: ` : ""}${p.pregunta.texto}<br><strong>${respuestaEnTexto(p, respuestas[p.clave])}</strong></span>
                  <button type="button" class="enlace" data-ir="${p.clave}">Cambiar<span class="solo-lector">: ${p.pregunta.texto}</span></button>
                </li>`,
            )
            .join("")}</ul>
        </details>
        <details class="plegado">
          <summary>Hasta dónde llega este resultado</summary>
          <ul class="razones">
            <li>Es un piloto y no es asesoramiento legal. Contrastamos las reglas con el Reglamento el ${REVISION}, pero ningún jurista las ha validado todavía.</li>
            <li>Lo que no habéis marcado, no lo hemos evaluado.</li>
            <li>Los papeles son modelos para adaptar. Tenerlos no basta: hay que hacer lo que dicen.</li>
            <li>Las multas llegan a 35 millones de euros o el 7 % de la facturación por usos prohibidos, y a 15 millones o el 3 % por las de alto riesgo, de transparencia y de los modelos de uso general. En los usos prohibidos, el alto riesgo y la transparencia, a las pymes se les aplica la cifra más baja de las dos. ${ley("art. 99")} ${ley("art. 101")}</li>
            <li>En España la obligación existe, pero la ley que debía fijar las sanciones propias caducó en octubre de 2026 y no nos consta otra.</li>
            <li>El Reglamento solo aplaza de forma expresa una parte de lo que exige al alto riesgo. Entendemos que el registro, el seguimiento y el derecho a una explicación empiezan a la vez que el resto. ${ley("art. 113")}</li>
            <li>Si vuestra IA es de código abierto y no es de alto riesgo, ni prohibida, ni tiene que avisar, el Reglamento no se le aplica. ${ley("art. 2.12")}</li>
          </ul>
        </details>
        <button type="button" class="enlace" data-accion="reiniciar">Empezar otra evaluación</button>
      </section>
    </div>
  `;
}

/** Lo que llega con fecha. Si toca por usarla y por contar como fabricantes, se separa. */
function conFecha(fecha: string, despues: Tarea[], lista: (tareas: Tarea[]) => string): string {
  const tareas = despues.filter((t) => t.desde === fecha);
  const porUsarla = tareas.filter(esPorUsarla);
  const resto = tareas.filter((t) => !esPorUsarla(t));
  const grupos =
    porUsarla.length && resto.length
      ? `<h3>Por usarla</h3><ol class="tareas">${lista(porUsarla)}</ol><h3>Por contar como fabricantes o vendedores</h3><ol class="tareas">${lista(resto)}</ol>`
      : `<ol class="tareas">${lista(tareas)}</ol>`;
  const matiz = tareas.some((t) => t.plazo === "modelo")
    ? "Es el plazo de los modelos publicados antes de agosto de 2025."
    : "Es el plazo para tenerlo a punto. Si ya la usabais antes y no cambia de forma importante, puede que no os toque: confirmadlo. Si es para una administración, el tope es el 2 de agosto de 2030.";
  return `
    <section>
      <h2>A partir del ${fecha}</h2>
      <p class="nota">${matiz}</p>
      <details class="plegado con-fecha"><summary>Ver ${cosas(tareas.length)} que hacer</summary>${grupos}</details>
    </section>`;
}

export function pie(): string {
  return `
    <ul>${RECURSOS.map((r) => `<li>${enlace(r.url, r.nombre)}</li>`).join("")}</ul>
    <p>Piloto. Reglas revisadas el ${REVISION}. No es asesoramiento legal. ${enlace("https://github.com/mordonez/ask-ai-act", "Código en GitHub")}</p>
  `;
}
