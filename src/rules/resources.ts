/** Enlaces oficiales. El texto del Reglamento, siempre el consolidado en español. */

const CONSOLIDADO = "https://eur-lex.europa.eu/legal-content/ES/TXT/HTML/?uri=CELEX:02024R1689-20260727";

/** «art. 26.7» → su artículo en EUR-Lex; «Anexo III, punto 4.a» → su anexo. */
export function enlaceLegal(ref: string): string {
  const anexo = /^Anexo ([IVX]+)/.exec(ref)?.[1];
  if (anexo) return `${CONSOLIDADO}#anx_${anexo}`;
  const articulo = /^arts?\. (\d+)/.exec(ref)?.[1];
  return articulo ? `${CONSOLIDADO}#art_${articulo}` : CONSOLIDADO;
}

export interface Recurso {
  nombre: string;
  url: string;
}

export const RECURSOS: Recurso[] = [
  { nombre: "Reglamento de IA, texto consolidado en español (EUR-Lex)", url: CONSOLIDADO },
  { nombre: "Guías prácticas de AESIA, la agencia española de IA", url: "https://aesia.digital.gob.es/es/guias" },
  {
    nombre: "Preguntas frecuentes de la Comisión sobre formación en IA (en inglés)",
    url: "https://digital-strategy.ec.europa.eu/en/faqs/ai-literacy-questions-answers",
  },
  {
    nombre: "Directrices de la Comisión sobre transparencia (en inglés)",
    url: "https://digital-strategy.ec.europa.eu/en/library/guidelines-transparency-obligations-providers-and-deployers-ai-systems",
  },
];
