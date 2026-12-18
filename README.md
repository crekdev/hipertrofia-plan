# Plan 26 · Hipertrofia

Sitio estático (HTML, CSS y JS, sin dependencias ni compilación) con un plan de 6 meses para ganar masa muscular, armado desde el historial de la hoja **Base-Ejercicios**.

## Dónde está

Publicado en GitHub Pages: **https://crekdev.github.io/hipertrofia-plan/**

## Cómo abrirlo

- **En tu computador:** descomprime el .zip y abre `index.html` con doble clic.
- **En el teléfono (recomendado para el gimnasio):** súbelo a un hosting estático y abre la URL. Por ejemplo:
  - **Netlify Drop:** arrastra la carpeta a https://app.netlify.com/drop.
  - **GitHub Pages:** crea un repo, sube los archivos y activa Pages en la rama `main`.
  Después, en el navegador del teléfono, usa "Agregar a pantalla de inicio".

Los registros se guardan en el navegador donde los anotas (localStorage), separados por dirección: la versión publicada y una copia local no comparten datos. Para pasar registros a la URL publicada (o a otro teléfono): en el sitio anterior, **Guía → Descargar respaldo**; en el nuevo, **Guía → Restaurar respaldo**.

`js/seed.js` es opcional: si existe y se carga antes de `js/app.js`, se usa como respaldo inicial cuando el navegador no tiene datos. No se sube al repo porque el sitio es público. Si cambias de dispositivo, usa **Guía → Descargar respaldo** y luego **Restaurar respaldo** en el otro.

## Estructura del plan

| Semanas | Fase | Qué cambia |
|---|---|---|
| 1–2 | Reentrada | 3 días, tu ciclo actual. Cargas al 80/90 % (tren superior) y 70/85 % (piernas). RIR 4 → 3 |
| 3–6 | Bloque 1 · Base de hipertrofia | 4 días. 3 semanas de carga + descarga en la semana 6 |
| 7–10 | Bloque 2 · Volumen progresivo | Más series |
| 11–14 | Bloque 3 · Volumen alto | El bloque con más trabajo total |
| 15–18 | Bloque 4 · Fuerza-hipertrofia | Básicos en 6–10 reps |
| 19–22 | Bloque 5 · Intensificación | RIR 1–2 |
| 23–26 | Bloque 6 · Pico y marcas | Semana 25 de marcas, semana 26 de descarga y medición final |

Rutinas desde la semana 3: Superior A (lunes), Inferior A (martes), Superior B (jueves), Inferior B (viernes) y Cardio suave opcional (sábado).

## Cómo progresa la carga

1. La **proyección** sube de forma lineal desde tu último registro hasta la meta, solo en semanas de carga. Las descargas bajan ~10 % y dejan 2 series.
2. Al registrar, la **carga sugerida** usa progresión doble sobre tu último registro real: si llegaste al tope del rango con RIR ≥ 1, sube un salto; si quedaste 3+ reps bajo el rango, baja uno; si no, se mantiene. Nunca se adelanta más de dos saltos a la proyección.

## Archivos

```
index.html        estructura y navegación
css/styles.css    estilos (modo oscuro, pensado para móvil)
js/data.js        ejercicios, cargas de partida, metas, bloques e historial ← edita aquí
js/app.js         lógica: plan, sugerencias, registro, metas, exportación
```

Para cambiar una meta o carga de partida edita `EX` en `js/data.js`. La meta debe ser la carga de partida más un múltiplo del salto (`inc`) para que la proyección llegue exacto.

## Pasar los datos a Base-Ejercicios

**Guía → Exportar para Base-Ejercicios (.csv)** genera un archivo con las mismas columnas de la hoja (peso con coma decimal, fecha M/D/AAAA). Ábrelo y pega las filas al final de "Hoja 1". Las rutinas nuevas aparecen como "Inferior A" e "Inferior B".

## Aviso

Es una guía general de entrenamiento, no una indicación médica. Si aparece dolor articular que no se va, para y consulta a un profesional.
