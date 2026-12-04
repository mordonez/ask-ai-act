# Glosario de ask-ai-act

Términos del dominio, uno por entrada. Los agentes los usan tal cual (skill `domain-modeling`).

**Sistema de IA**:
Lo que una organización inventaría y evalúa: un sistema, herramienta o modelo que puede caer bajo el Reglamento europeo de IA (UE 2024/1689). Cada evaluación se refiere a uno.
_Evitar_: aplicación, producto, algoritmo

**Clasificación**:
La conclusión legal sobre un Sistema de IA (fuera de ámbito, prohibido, GPAI, alto riesgo, transparencia…), con la respuesta que la provocó y el artículo o anexo que la sustenta.
_Evitar_: nivel de riesgo «probable», puntuación

**Rol**:
La posición de la organización respecto al Sistema de IA (por ejemplo, proveedor o responsable del despliegue). Cambia qué Obligaciones tiene.
_Evitar_: perfil, tipo de usuario

**Obligación**:
Lo que el Reglamento exige a un Rol para una Clasificación dada, con su referencia legal.
_Evitar_: requisito suelto, tarea

**Plan de acción**:
La lista de Obligaciones de una Clasificación y un Rol, convertida en trabajo con responsable y evidencia, exportable.
_Evitar_: informe, checklist

**Árbol de reglas**:
El conjunto versionado de preguntas y reglas que decide la Clasificación. Es trazable y lo decide siempre el código, nunca un modelo de IA.
_Evitar_: algoritmo, motor, cuestionario

**«No se puede determinar todavía»**:
Resultado correcto cuando faltan respuestas: se indica cuáles faltan en vez de inventar una Clasificación. «No lo sé» nunca se trata como «sí» ni como «no».
_Evitar_: «probable», «indeterminado» por defecto
