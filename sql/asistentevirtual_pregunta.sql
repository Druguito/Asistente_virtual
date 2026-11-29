-- Asistente virtual (mascota de Pulso de Bodega): preguntas que no entendió o respuestas marcadas como "no era esto".
-- Ejecutar en la BD sys_partes (primero en QA).
CREATE TABLE IF NOT EXISTS public.asistentevirtual_pregunta (
    id        serial PRIMARY KEY,
    texto     varchar(300) NOT NULL,
    tipo      varchar(20)  NOT NULL DEFAULT 'no_entendida',  -- no_entendida | no_util
    respuesta varchar(30),                                   -- destino que respondió (solo no_util)
    usuario   varchar(60),
    fecha     timestamp    NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS ix_asistentevirtual_pregunta_fecha ON public.asistentevirtual_pregunta (fecha DESC);

-- Para revisar qué hay que enseñarle:
-- SELECT lower(texto) AS pregunta, tipo, respuesta, count(*) AS veces, max(fecha) AS ultima
--   FROM public.asistentevirtual_pregunta GROUP BY 1, 2, 3 ORDER BY veces DESC, ultima DESC;
