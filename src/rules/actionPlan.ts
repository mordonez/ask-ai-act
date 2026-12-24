import { APLICACION_ALTO_RIESGO } from "./fechas";
import type { Role } from "./questions";
import type { ClassificationLabel, ClassificationResult } from "./types";

/**
 * Convierte una clasificación (+ rol, si se conoce) en un plan de
 * acción: obligaciones, qué guía de AESIA consultar para cada una, y
 * la próxima acción concreta. Contenido tomado del post del blog
 * ("El Reglamento europeo de IA: por dónde empezar") y de
 * sources/aesia/notas/ — no inventado aquí.
 *
 * Principio de AGENTS.md: esto es texto fijo asociado a cada
 * combinación (label, role), no generado por un modelo. Si se añade
 * un modelo más adelante (Fase 3) será para explicar este plan en
 * lenguaje natural, no para decidir su contenido.
 */

export interface ActionItem {
  obligation: string;
  guide: string;
}

export interface ActionPlan {
  nextAction: string;
  deadlineNote?: string;
  items: ActionItem[];
}

const PROVEEDOR_ALTO_RIESGO: ActionItem[] = [
  { obligation: "Sistema de gestión de la calidad documentado", guide: "Guía 4" },
  { obligation: "Gestión de riesgos durante todo el ciclo de vida", guide: "Guía 5" },
  { obligation: "Gobernanza de datos de entrenamiento, validación y prueba", guide: "Guía 7" },
  { obligation: "Medición de precisión, solidez y ciberseguridad", guide: "Guías 9, 10 y 11" },
  { obligation: "Diseñar el sistema para permitir supervisión humana efectiva", guide: "Guía 6" },
  { obligation: "Instrucciones de uso y transparencia hacia el responsable del despliegue", guide: "Guía 8" },
  { obligation: "Documentación técnica completa (Anexo IV)", guide: "Guía 15" },
  { obligation: "Evaluación de conformidad antes de comercializar o poner en servicio", guide: "Guía 3" },
  { obligation: "Registros automáticos de eventos", guide: "Guía 12" },
  { obligation: "Vigilancia poscomercialización y notificación de incidentes graves", guide: "Guías 13 y 14" },
];

const RESPONSABLE_DESPLIEGUE_ALTO_RIESGO: ActionItem[] = [
  { obligation: "Usar el sistema conforme a las instrucciones del proveedor", guide: "Guía 8" },
  {
    obligation: "Supervisión humana operativa: quién supervisa, con qué información y capacidad de intervenir",
    guide: "Guía 6",
  },
  {
    obligation: "Comprobar si corresponde una evaluación de impacto en derechos fundamentales (EIDF/FRIA, art. 27)",
    guide: "Guía 1, apartado de roles",
  },
  { obligation: "Conservar los registros que genere el sistema", guide: "Guía 12" },
  { obligation: "Detectar, clasificar y notificar incidentes graves si se producen", guide: "Guía 14" },
];

const IMPORTADOR_DISTRIBUIDOR_ALTO_RIESGO: ActionItem[] = [
  {
    obligation: "Verificar que el proveedor ha completado la evaluación de conformidad y el marcado CE",
    guide: "Guía 3",
  },
  { obligation: "Conservar la documentación de conformidad y poder aportarla a la autoridad", guide: "Guía 15" },
  { obligation: "No introducir en el mercado ni distribuir si hay indicios de incumplimiento", guide: "Guía 1" },
];

const GUIA_ART_50 = "Directrices de la Comisión sobre el art. 50";

/**
 * El art. 50 reparte las obligaciones: 50.1 y 50.2 son del proveedor;
 * 50.3 y 50.4, del responsable del despliegue. Cada una aparece solo si
 * su artículo está en los `legalRefs` y el rol es el suyo. Sin rol
 * conocido se listan todas, diciendo de quién es cada una.
 */
const TRANSPARENCIA: { ref: string; quien: Role; obligation: string }[] = [
  {
    ref: "art. 50.1",
    quien: "proveedor",
    obligation: "Informar de que se interactúa con un sistema de IA (p. ej. chatbot)",
  },
  {
    ref: "art. 50.2",
    quien: "proveedor",
    obligation: "Marcar técnicamente (formato legible por máquina) el contenido sintético generado o manipulado",
  },
  {
    ref: "art. 50.4",
    quien: "responsable_despliegue",
    obligation: "Divulgar al público que el contenido publicado ha sido generado o manipulado por IA",
  },
  {
    ref: "art. 50.3",
    quien: "responsable_despliegue",
    obligation:
      "Informar del funcionamiento a las personas expuestas a la categorización biométrica o el reconocimiento de emociones",
  },
];

const DE_QUIEN: Partial<Record<Role, string>> = {
  proveedor: "obliga al proveedor",
  responsable_despliegue: "obliga a quien usa el sistema",
};

function transparenciaItems(legalRefs: string[], role: Role | undefined): ActionItem[] {
  return TRANSPARENCIA.filter((t) => legalRefs.includes(t.ref) && (!role || t.quien === role)).map((t) => ({
    obligation: role ? t.obligation : `${t.obligation} (${DE_QUIEN[t.quien]})`,
    guide: GUIA_ART_50,
  }));
}

function plazoAltoRiesgo(legalRefs: string[]): string {
  return legalRefs.includes("Anexo I")
    ? `Fecha límite: ${APLICACION_ALTO_RIESGO.anexoI} (Anexo I). Si además encaja en un ámbito del Anexo III, ${APLICACION_ALTO_RIESGO.anexoIII}.`
    : `Fecha límite: ${APLICACION_ALTO_RIESGO.anexoIII} (Anexo III).`;
}

const GPAI_BASE: ActionItem[] = [
  {
    obligation: "Documentación técnica del modelo, mantenida y actualizada",
    guide: "Reglamento, Capítulo V (art. 53)",
  },
  {
    obligation: "Información y documentación suficiente para quienes integren el modelo en su propia aplicación",
    guide: "Reglamento, Capítulo V (art. 53)",
  },
  {
    obligation: "Política de cumplimiento de la normativa de derechos de autor de la UE",
    guide: "Reglamento, Capítulo V (art. 53)",
  },
  {
    obligation: "Resumen suficientemente detallado del contenido usado para entrenar el modelo",
    guide: "Reglamento, Capítulo V (art. 53)",
  },
];

const GPAI_RIESGO_SISTEMICO_EXTRA: ActionItem[] = [
  {
    obligation: "Evaluación del modelo con protocolos estandarizados, incluidas pruebas adversariales",
    guide: "Reglamento, Capítulo V (art. 55)",
  },
  {
    obligation: "Evaluación y mitigación de los riesgos sistémicos a nivel de la Unión",
    guide: "Reglamento, Capítulo V (art. 55)",
  },
  {
    obligation: "Seguimiento, documentación y notificación de incidentes graves",
    guide: "Reglamento, Capítulo V (art. 55)",
  },
  {
    obligation: "Garantizar un nivel adecuado de ciberseguridad del modelo y su infraestructura",
    guide: "Reglamento, Capítulo V (art. 55)",
  },
];

function altoRiesgoItems(role: Role | undefined): ActionItem[] {
  switch (role) {
    case "proveedor":
      return PROVEEDOR_ALTO_RIESGO;
    case "responsable_despliegue":
      return RESPONSABLE_DESPLIEGUE_ALTO_RIESGO;
    case "importador":
    case "distribuidor":
    case "representante_autorizado":
      return IMPORTADOR_DISTRIBUIDOR_ALTO_RIESGO;
    default:
      // Sin rol conocido: mostrar el conjunto completo, sin filtrar por rol.
      return [
        ...PROVEEDOR_ALTO_RIESGO,
        ...RESPONSABLE_DESPLIEGUE_ALTO_RIESGO.filter(
          (item) => !PROVEEDOR_ALTO_RIESGO.some((p) => p.obligation === item.obligation),
        ),
      ];
  }
}

export function buildActionPlan(result: ClassificationResult, role: Role | undefined): ActionPlan {
  const label: ClassificationLabel = result.label;
  const transparencia = transparenciaItems(result.legalRefs, role);

  switch (label) {
    case "fuera_de_ambito":
      return {
        nextAction:
          "Documenta por qué el sistema queda fuera del ámbito del Reglamento (por si cambia su diseño o finalidad) y continúa con el siguiente sistema de tu inventario.",
        items: [],
      };

    case "uso_prohibido":
      return {
        nextAction:
          "Detén el desarrollo o el uso del sistema en esta finalidad y consulta asesoría legal antes de continuar. No puede comercializarse ni ponerse en servicio salvo excepción expresa del Reglamento.",
        items: [{ obligation: "Revisión jurídica de las excepciones aplicables al artículo 5", guide: "Guía 1" }],
      };

    case "alto_riesgo":
      return {
        nextAction: role
          ? "Empieza por el sistema de gestión de riesgos y la gobernanza de datos — son la base de la que dependen el resto de requisitos."
          : "Responde primero a qué rol tiene tu organización en este sistema: las obligaciones concretas dependen de ello.",
        deadlineNote: `${plazoAltoRiesgo(result.legalRefs)}${transparencia.length ? " Las obligaciones de transparencia ya son exigibles." : ""}`,
        items: [...transparencia, ...altoRiesgoItems(role)],
      };

    case "obligaciones_transparencia":
      return {
        nextAction: transparencia.length
          ? "Implementa las obligaciones de transparencia que apliquen a tu sistema, listadas abajo. Ya son exigibles."
          : "Las obligaciones de transparencia de este sistema son de otro: con tu papel no te toca ninguna. Lo que sí te toca, si lo usas o lo desarrollas, es apoyar la formación en IA de quienes lo manejan (art. 4).",
        items: transparencia,
      };

    case "modelo_uso_general": {
      const esRiesgoSistemico = result.legalRefs.includes("art. 51");
      return {
        nextAction:
          "Reúne primero la documentación técnica del modelo y la política de derechos de autor — son la base del resto de obligaciones de proveedor de GPAI.",
        deadlineNote:
          "Fecha límite: 2 de agosto de 2025 para modelos nuevos; hasta el 2 de agosto de 2027 si el modelo ya estaba comercializado antes de esa fecha.",
        items: [...GPAI_BASE, ...(esRiesgoSistemico ? GPAI_RIESGO_SISTEMICO_EXTRA : []), ...transparencia],
      };
    }

    case "sin_obligaciones_especificas":
      return {
        nextAction:
          "Aunque este árbol no detecta obligaciones específicas, comprueba igualmente la obligación general de alfabetización en IA de quienes lo operan (art. 4).",
        items: [],
      };

    case "no_determinado":
      return {
        nextAction: "Responde a las preguntas pendientes antes de poder dar un plan de acción.",
        items: [],
      };
  }
}
