# Guía 16 — Manual de checklist de guías de requisitos

## En una frase

Documenta el manejo de una herramienta Excel externa (una por cada uno de los 12 requisitos del Reglamento) con la que las entidades del sandbox se autodiagnostican y diseñan su Plan de Adaptación (PDA); el documento en sí es un manual de instrucciones de esa hoja de cálculo, no una checklist de contenido.

## Qué dice de verdad

La guía es corta (17 páginas, de las cuales apenas 8 son contenido real) porque no repite los requisitos técnicos: solo explica cómo usar una herramienta que vive fuera del PDF, un documento Excel con 9 pestañas idéntico en estructura para cada uno de los 12 requisitos de alto riesgo (sistema de gestión de la calidad, gestión de riesgos, supervisión humana, datos y gobernanza de datos, transparencia, precisión, solidez, ciberseguridad, registros, documentación técnica, vigilancia poscomercialización y gestión de incidentes graves). De las 9 pestañas, 5 son informativas (Portada, Intro, Artículo RIA, Medidas Guías (MG), Relación MG-Apartado) y 4 son operativas, es decir, las que realmente rellena la entidad: Autoeval MG, Medidas Adicionales (MA), Relación MA-Apartado y Autoeval MA.

El mecanismo operativo real es este: en "Autoeval MG" cada medida orientativa recogida en la guía correspondiente aparece ya pre-relacionada con un apartado del artículo, y la entidad solo rellena dos campos por fila — "Nivel de dificultad percibido" (00. Alto / 01. Medio / 02. Bajo) y "Nivel de madurez" (una escala L1 a L8: desde "no documentada ni implementada" hasta "documentada e implementada", pasando por combinaciones intermedias, más L8 "medida no necesaria"). Al seleccionar el nivel de madurez, dos columnas se autocompletan: "Estado Diagnóstico" (pendiente/ya diagnosticada) y "Plan de Adaptación", que mapea cada nivel de madurez a una acción concreta (documentar e implementar / implementar / documentar / adaptación completa / ninguna adaptación requerida) mediante una tabla de correspondencia fija de 8 filas. Las pestañas "Medidas Adicionales" permiten a la entidad proponer medidas propias no recogidas en la guía, que la SEDIA evalúa y marca como OK/NO_OK con comentarios, y que si se aprueban se replican en el mismo ciclo de autoevaluación de la pestaña "Autoeval MA".

Sí funciona como checklist accionable dentro de ese Excel — tiene casillas de selección, valores cerrados, y una lógica automática de derivación del plan de trabajo — pero eso vive en un fichero que no está en el propio PDF: el documento entregado es únicamente la explicación de las pestañas, con capturas de pantalla de ejemplo (la checklist de transparencia se usa como ejemplo visual recurrente). El PDF, tomado solo, es descriptivo: dice qué hace cada pestaña, no contiene la checklist en sí.

## De dónde viene esto (marcos previos)

El diseño encaja con la fase de diagnóstico habitual en cualquier sandbox regulatorio: autoevaluación de brecha (gap analysis) contra un marco normativo, seguida de un plan de adaptación con plazos y esfuerzos — un patrón común en consultoría de cumplimiento (ISO, RGPD, ENS) donde primero se mide "nivel de madurez" contra un catálogo de controles y luego se deriva un plan de remediación. La escala de madurez L1-L8 recuerda a modelos de madurez de capacidad tipo CMMI, aunque aquí combina dos ejes (documentación e implementación) en una única escala en vez de niveles ortogonales.

## Lo que aporta de nuevo

Lo específico aquí no es de IA sino del propio diseño del sandbox español: la existencia de 12 checklists paralelas (una por requisito de alto riesgo) generadas directamente de las 13 guías temáticas del sandbox, con una relación de trazabilidad explícita entre cada medida propuesta en la guía y el apartado del artículo del Reglamento al que corresponde (pestaña "Relación MG-Apartado"). La capacidad de que la entidad proponga "Medidas Adicionales" propias y que la SEDIA las valide (con posibilidad de que pasen a ser reconocidas como aplicables "en España y Europa") es un mecanismo de retroalimentación normativa poco habitual en una checklist de cumplimiento estándar.

## Ejemplos/casos de uso reales que usa la guía

No usa los casos de uso "Sistema de promoción de empleados" / "Sistema de concesión de ayudas" de otras guías del sandbox. Los únicos ejemplos son capturas de pantalla ilustrativas de la propia herramienta Excel aplicadas siempre al requisito de transparencia (portada, artículo, medidas guía, relación medidas-apartado, autoevaluación) y un ejemplo de datos de prueba en las pestañas de Medidas Adicionales y su relación/autoevaluación asociadas.

## Juicio honesto

No es una checklist accionable en el sentido de "documento con casillas que se marcan al leerlo": es el manual de usuario de una checklist accionable que existe en otro fichero (el Excel), que esta guía no reproduce. Quien solo tenga el PDF no puede ejecutar el autodiagnóstico — necesita las 12 hojas de cálculo reales, que no forman parte del texto entregado. En ese sentido sí es, estructuralmente, "un índice más disfrazado de checklist": un índice explicado con mucho detalle de mecánica (qué columna se autocompleta, qué valores admite cada desplegable) pero sin contenido evaluable dentro del propio documento.

Dicho esto, el diseño que describe (escala de madurez cerrada de 8 valores, mapeo automático a un plan de acción de 5 posibles resultados, trazabilidad medida↔artículo↔apartado) es genuinamente reutilizable como especificación para construir una checklist interactiva real fuera del sandbox — el "esqueleto" es bueno y está bien pensado (derivación automática de acciones, distinción entre estado de diagnóstico y nivel de madurez, posibilidad de medidas no previstas). Para una checklist interactiva en un post o landing, lo aprovechable no es el texto de esta guía (que es puramente descriptivo de una interfaz de Excel) sino la lógica de negocio que describe: una tabla de 12 requisitos × medidas-por-requisito, cada una con un desplegable de madurez L1-L8 que deriva automáticamente una acción recomendada, más una relación medida↔apartado del artículo correspondiente. Habría que reconstruir el contenido real (las Medidas Guías) a partir de las guías 3-14 (donde sí vive la sustancia), porque la guía 16 no las reproduce, solo referencia que existen "pre-informadas" en el Excel.

## Términos clave para glosario

- **Plan de Adaptación (PDA)**: plan de trabajo que cada entidad diseña a partir del autodiagnóstico, con plazos y esfuerzos, para implementar las medidas pendientes de cumplimiento del Reglamento.
- **Medidas Guías (MG)**: medidas orientativas de "cómo" cumplir cada requisito, recogidas en las guías temáticas del sandbox (no son de obligado cumplimiento, sí de referencia).
- **Medidas Adicionales (MA)**: medidas propuestas por la propia entidad, no recogidas en la guía correspondiente, que la SEDIA evalúa y puede validar como equivalentes.
- **Nivel de madurez (L1-L8)**: escala cerrada que combina estado de documentación e implementación de una medida, desde "no documentada ni implementada" (L1) hasta "documentada e implementada" (L5), incluyendo el valor especial L8 "medida no necesaria".
- **Nivel de dificultad percibido**: valoración cualitativa (Alto/Medio/Bajo) de lo costoso que sería para la entidad aplicar una medida a un apartado concreto.
- **Estado Diagnóstico**: campo autocalculado que indica si una relación medida-apartado ya ha sido evaluada o está pendiente.
- **Fase de diagnóstico**: primera fase del sandbox español, centrada en el autodiagnóstico de brecha y el diseño del Plan de Adaptación, previa a la ejecución de las medidas.
