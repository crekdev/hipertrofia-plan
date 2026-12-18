/* =========================================================
   Plan de hipertrofia · 26 semanas
   Datos del plan: ejercicios, rutinas, bloques e historial.
   Para ajustar cargas de partida o metas, edita EX.
   ========================================================= */
window.PLAN = (() => {
  // Lunes en que arranca la semana 1 (se puede cambiar en Guía → Ajustes)
  const START_DATE = '2026-12-07';
  const TOTAL_WEEKS = 26;

  // type: comp = básico multiarticular · acc = accesorio con carga · iso = aislado
  //       bw = peso corporal · prep = movilidad/estiramiento · cardio
  // start = carga de partida (último registro en Base-Ejercicios) · goal = meta a 6 meses
  // inc = salto mínimo de carga (la meta debe ser start + múltiplo de inc para que la proyección llegue exacto) · legs = tren inferior (reentrada más prudente)
  const EX = {
    movSup:   { name: 'Movilidad superior', sheet: 'Movilidad superior', cat: 'Movilidad', type: 'prep' },
    estSup:   { name: 'Estiramiento superior', sheet: 'Estiramiento superior', cat: 'Estiramiento', type: 'prep' },
    movInf:   { name: 'Movilidad tren inferior', sheet: 'Movilidad tren inferior', cat: 'Piernas', type: 'prep' },
    estInf:   { name: 'Estiramiento tren inferior', sheet: 'Estiramiento tren inferior', cat: 'Piernas', type: 'prep' },
    cardio:   { name: 'Cardio zona 2 (saco, spinning o trote)', sheet: 'Cardio zona 2', cat: 'Cardio', type: 'cardio' },

    banca:     { name: 'Press banca plano', sheet: 'Press banca plano', cat: 'Empuje (Pecho)', type: 'comp', inc: 2.5, start: 22, goal: 34.5, key: true },
    militar:   { name: 'Press militar', sheet: 'Press militar', cat: 'Empuje (Hombros)', type: 'comp', inc: 1.25, start: 10, goal: 15, key: true },
    inclinado: { name: 'Press inclinado con mancuernas (30–45°)', sheet: 'Press banca mancuernas 30-45 grados de inclinacion', cat: 'Pecho', type: 'acc', inc: 1, start: 10, goal: 16, unit: 'kg por mancuerna' },
    triceps:   { name: 'Press de tríceps con barra', sheet: 'press de tríceps barra', cat: 'Aislado (Tríceps)', type: 'iso', inc: 2.5, start: 15, goal: 25 },
    rueda:     { name: 'Rueda abdominal', sheet: 'Rueda', cat: 'Core', type: 'bw', reps: [10, 15] },

    dominadas: { name: 'Dominadas (banda, sin banda o con lastre)', sheet: 'Dominadas (o jalón) banda morada', cat: 'Tracción (Espalda)', type: 'bw', reps: [6, 10], band: true, key: true },
    remoPolea: { name: 'Remo en polea', sheet: 'Remo Polea', cat: 'Tracción (Espalda)', type: 'comp', inc: 2, start: 28, goal: 40, key: true },
    remoMan:   { name: 'Remo con mancuerna a una mano', sheet: 'Remo mancuerna a una mano', cat: 'Tracción (Espalda)', type: 'acc', inc: 1, start: null, isNew: true, unit: 'kg por mancuerna' },
    curl:      { name: 'Curl de bíceps sentado', sheet: 'Curl de biceps sentado', cat: 'Aislado (Bíceps)', type: 'iso', inc: 1, start: 10, goal: 14 },
    laterales: { name: 'Elevaciones laterales', sheet: 'Elevaciones laterlaes', cat: 'Empuje (Hombros)', type: 'iso', inc: 1, start: 8, goal: 11 },

    sentadilla: { name: 'Sentadilla con barra', sheet: 'Sentadilla con barra', cat: 'Piernas', type: 'comp', inc: 2.5, start: 22, goal: 39.5, legs: true, key: true },
    pmr:        { name: 'Peso muerto rumano con barra', sheet: 'Peso muerto rumano con barra', cat: 'Piernas', type: 'comp', inc: 2.5, start: 22, goal: 42, legs: true, key: true },
    hip:        { name: 'Hip thrust con barra', sheet: 'Hip thrust con barra', cat: 'Piernas', type: 'comp', inc: 2.5, start: 22, goal: 49.5, legs: true, key: true },
    gemelos:    { name: 'Gemelos con barra', sheet: 'Gemelos con barra', cat: 'Piernas', type: 'iso', inc: 2.5, start: 20, goal: 35, legs: true },
    zancada:    { name: 'Zancada atrás con mancuernas', sheet: 'Zancada atrás con mancuernas', cat: 'Piernas', type: 'acc', inc: 1, start: null, isNew: true, legs: true, unit: 'kg por mancuerna' },
    bulgara:    { name: 'Sentadilla búlgara con mancuernas', sheet: 'Sentadilla búlgara con mancuernas', cat: 'Piernas', type: 'acc', inc: 1, start: null, isNew: true, legs: true, unit: 'kg por mancuerna' },

    // ---- Solo peso corporal (periodos sin implementos ni barra para colgarse) ----
    // video: id de YouTube con un ejemplo (videoLang: idioma del video)
    // levels: variantes de menor a mayor dificultad · startLevel: variante de partida · big: cuenta como básico (más series)
    movGen:     { name: 'Movilidad general (cuello, hombros, cadera, tobillos)', sheet: 'Movilidad general', cat: 'Movilidad', type: 'prep' },
    estGen:     { name: 'Estiramiento general', sheet: 'Estiramiento general', cat: 'Estiramiento', type: 'prep' },
    cardioViaje:{ name: 'Cardio suave (trote, caminata rápida o subir cerros)', sheet: 'Cardio zona 2', cat: 'Cardio', type: 'cardio' },
    flexiones:  { name: 'Flexiones de brazos', sheet: 'Flexiones', cat: 'Empuje (Pecho)', video: '5Mirxt72nLw', videoLang: 'es', type: 'bw', travel: true, big: true, reps: [8, 20], levels: ['Inclinadas (manos en una silla)', 'En el suelo', 'Pies elevados en una silla', 'Pies elevados con pausa de 2 s abajo'], startLevel: 1, how: 'Cuerpo recto, codos a ~45°, pecho casi al suelo. Si pasas de 20 reps, sube de variante.' },
    pike:       { name: 'Flexiones pike (hombros)', sheet: 'Flexiones pike', cat: 'Empuje (Hombros)', video: 'xMvv9gFxCBM', videoLang: 'es', type: 'bw', travel: true, reps: [6, 15], levels: ['Manos y pies en el suelo', 'Pies elevados en una silla'], how: 'Cadera arriba formando una V invertida; baja la cabeza hacia el suelo entre las manos.' },
    fondosSilla:{ name: 'Fondos de tríceps en una silla', sheet: 'Fondos en silla', cat: 'Aislado (Tríceps)', video: 'Ozjq93los6A', videoLang: 'es', type: 'bw', travel: true, reps: [8, 20], levels: ['Rodillas dobladas', 'Piernas estiradas', 'Pies sobre otra silla'], how: 'Silla firme contra la pared. Hombros lejos de las orejas; baja hasta ~90° de codo, no más.' },
    remoPuerta: { name: 'Remo en marco de puerta (a una mano)', sheet: 'Remo en marco de puerta', cat: 'Tracción (Espalda)', video: 'KH1qPoZ4Klw', videoLang: 'en', type: 'bw', travel: true, big: true, reps: [8, 15], levels: ['Cuerpo poco inclinado', 'Cuerpo más inclinado', 'Más inclinado con pausa de 2 s'], how: 'Toma el marco con una mano, pies junto a la base, cuerpo recto inclinado hacia atrás y lleva el pecho al marco. Cuanto más cerca de la puerta pongas los pies, más difícil. Alterna la palma hacia ti para trabajar más el bíceps.' },
    remoMesa:   { name: 'Remo invertido bajo una mesa firme', sheet: 'Remo invertido en mesa', cat: 'Tracción (Espalda)', video: '6NTruShwwKk', videoLang: 'en', type: 'bw', travel: true, big: true, reps: [6, 15], levels: ['Rodillas dobladas', 'Piernas estiradas', 'Piernas estiradas con pausa de 2 s arriba'], how: 'Solo si la mesa es pesada y no se vuelca (pruébala antes). Si no hay una así, haz el remo en marco de puerta.' },
    ytw:        { name: 'Y-T-W boca abajo', sheet: 'Y-T-W prono', cat: 'Tracción (Espalda alta)', video: 'R6hm0NI_e58', videoLang: 'en', type: 'bw', travel: true, reps: [8, 12], how: 'Boca abajo, levanta los brazos formando Y, luego T, luego W; 2 s arriba en cada una. Las reps son por letra.' },
    superman:   { name: 'Superman con pausa', sheet: 'Superman', cat: 'Tracción (Lumbar)', video: 'jzlrLlYwRxE', videoLang: 'es', type: 'bw', travel: true, reps: [10, 15], how: 'Boca abajo, sube brazos y piernas a la vez y aguanta 2 s arriba.' },
    bulgaraPC:  { name: 'Sentadilla búlgara (pie de atrás en una silla)', sheet: 'Sentadilla búlgara peso corporal', cat: 'Piernas', video: 'nTePyA-hhD4', videoLang: 'es', type: 'bw', travel: true, big: true, reps: [8, 15], levels: ['Normal', 'Bajada de 3 s', 'Bajada de 3 s y pausa de 2 s abajo'], how: 'Reps por pierna. Torso levemente inclinado, rodilla de adelante en línea con el pie.' },
    sentTempo:  { name: 'Sentadilla lenta', sheet: 'Sentadilla peso corporal', cat: 'Piernas', video: 'GT3WyYA2wNo', videoLang: 'en', type: 'bw', travel: true, big: true, reps: [12, 25], levels: ['Bajada de 3 s', 'Bajada de 3 s y pausa de 2 s abajo', 'Con salto suave al subir'], how: 'Baja hasta donde mantengas la espalda neutra. La lentitud es la carga.' },
    puente1:    { name: 'Puente de glúteo a una pierna', sheet: 'Puente de glúteo a una pierna', cat: 'Piernas', video: '7f4Ey9AnRyY', videoLang: 'es', type: 'bw', travel: true, big: true, reps: [8, 15], levels: ['Hombros en el suelo', 'Hombros sobre una silla (hip thrust)', 'Hip thrust con pausa de 2 s arriba'], how: 'Reps por pierna. Empuja con el talón y aprieta el glúteo arriba.' },
    pmr1:       { name: 'Peso muerto rumano a una pierna (sin peso)', sheet: 'Peso muerto rumano a una pierna', cat: 'Piernas', video: 'u8g_1Q_E8G4', videoLang: 'es', type: 'bw', travel: true, reps: [8, 12], levels: ['Con un dedo apoyado en la pared', 'Sin apoyo', 'Sin apoyo y bajada de 3 s'], how: 'Reps por pierna. Espalda recta, cadera atrás, siente el estiramiento en el femoral.' },
    talones:    { name: 'Elevación de talones a una pierna (en un escalón)', sheet: 'Gemelos a una pierna', cat: 'Piernas', video: 'uW-o6aXFV_w', videoLang: 'en', type: 'bw', travel: true, reps: [12, 20], how: 'Reps por pierna. Baja el talón bajo el escalón y sube del todo; 1 s arriba.' },
    crunchInv:  { name: 'Crunch inverso', sheet: 'Crunch inverso', cat: 'Core', video: 'n5zmEJmTixg', videoLang: 'es', type: 'bw', travel: true, reps: [10, 20], how: 'Lleva las rodillas al pecho despegando la pelvis del suelo, sin impulso.' },
    deadBug:    { name: 'Dead bug', sheet: 'Dead bug', cat: 'Core', video: 'HN3wyEcYC2g', videoLang: 'es', type: 'bw', travel: true, reps: [8, 12], how: 'Reps por lado. Zona lumbar pegada al suelo todo el tiempo.' },
  };

  // Periodos sin implementos: las sesiones cuyo día planificado cae en el rango se reemplazan
  // por rutinas de cuerpo completo solo con peso corporal (se editan en Guía → Ajustes).
  const TRAVEL_DEFAULT = [{ from: '2026-12-21', to: '2026-12-29', label: 'Viaje al sur' }];
  const TRAVEL_ROUTINES = {
    A: ['movGen', 'bulgaraPC', 'flexiones', 'remoPuerta', 'puente1', 'pike', 'superman', 'crunchInv', 'estGen'],
    B: ['movGen', 'sentTempo', 'remoMesa', 'fondosSilla', 'pmr1', 'ytw', 'talones', 'deadBug', 'estGen'],
  };
  // Qué rutina de viaje reemplaza a cada sesión del plan
  const TRAVEL_MAP = { supA: 'A', infA: 'B', supB: 'A', infB: 'B', inf: 'B', cardio: 'cardio' };

  // Rutinas. Semanas 1–2 (reentrada): tu ciclo actual de 3 días.
  // Desde la semana 3: 4 días (piernas 2 veces por semana para más volumen).
  const SESSIONS = {
    reentry: [
      { id: 'supA', name: 'Superior A', day: 'Lunes', ex: ['movSup', 'banca', 'militar', 'inclinado', 'triceps', 'rueda'] },
      { id: 'inf', name: 'Inferior', day: 'Miércoles', ex: ['movInf', 'sentadilla', 'pmr', 'hip', 'gemelos', 'rueda', 'estInf'] },
      { id: 'supB', name: 'Superior B', day: 'Viernes', ex: ['movSup', 'dominadas', 'remoPolea', 'curl', 'laterales', 'rueda', 'estSup'] },
      { id: 'cardio', name: 'Cardio', day: 'Sábado', optional: true, ex: ['cardio'] },
    ],
    main: [
      { id: 'supA', name: 'Superior A', day: 'Lunes', ex: ['movSup', 'banca', 'militar', 'inclinado', 'triceps', 'rueda'] },
      { id: 'infA', name: 'Inferior A', day: 'Martes', ex: ['movInf', 'sentadilla', 'zancada', 'gemelos', 'rueda', 'estInf'] },
      { id: 'supB', name: 'Superior B', day: 'Jueves', ex: ['movSup', 'dominadas', 'remoPolea', 'remoMan', 'curl', 'laterales', 'rueda', 'estSup'] },
      { id: 'infB', name: 'Inferior B', day: 'Viernes', ex: ['movInf', 'pmr', 'hip', 'bulgara', 'rueda', 'estInf'] },
      { id: 'cardio', name: 'Cardio', day: 'Sábado', optional: true, ex: ['cardio'] },
    ],
  };

  // Bloques (mesociclos) de 4 semanas: 3 de carga + 1 de descarga.
  // sets: [sem1, sem2, sem3] · rir: objetivo por semana · reps por tipo de ejercicio
  const MESOS = {
    1: { name: 'Base de hipertrofia', focus: 'Recuperar técnica y volumen con cargas cómodas.', comp: [8, 12], acc: [8, 12], iso: [10, 15], setsComp: [3, 3, 4], setsIso: [3, 3, 3], rir: ['3', '2–3', '2'] },
    2: { name: 'Volumen progresivo', focus: 'Más series por grupo muscular, mismas reps.', comp: [8, 12], acc: [8, 12], iso: [10, 15], setsComp: [3, 4, 4], setsIso: [3, 3, 4], rir: ['3', '2', '1–2'] },
    3: { name: 'Volumen alto', focus: 'El bloque con más trabajo total del plan.', comp: [8, 12], acc: [8, 12], iso: [12, 15], setsComp: [4, 4, 5], setsIso: [3, 4, 4], rir: ['2–3', '2', '1–2'] },
    4: { name: 'Fuerza-hipertrofia', focus: 'Básicos en 6–10 reps para subir cargas.', comp: [6, 10], acc: [8, 12], iso: [10, 15], setsComp: [4, 4, 4], setsIso: [3, 4, 4], rir: ['2–3', '2', '1–2'] },
    5: { name: 'Intensificación', focus: 'Cargas más altas, cerca del fallo técnico.', comp: [6, 10], acc: [8, 12], iso: [10, 15], setsComp: [4, 4, 5], setsIso: [3, 4, 4], rir: ['2', '1–2', '1'] },
    6: { name: 'Pico y marcas', focus: 'Consolidar y medir las metas en la semana 25.', comp: [6, 10], acc: [8, 12], iso: [10, 15], setsComp: [4, 4, 3], setsIso: [3, 3, 3], rir: ['2', '1–2', '0–1'] },
  };

  const HABITS = [
    { id: 'protein', label: 'Proteína suficiente la mayoría de los días (1,6–2,2 g por kg)' },
    { id: 'sleep', label: 'Dormí 7 h o más la mayoría de las noches' },
    { id: 'weigh', label: 'Me pesé (mismo día, en ayunas)' },
  ];

  // Historial de la hoja Base-Ejercicios (sesiones con carga registrada)
  const HISTORY = [
    { date: '2026-09-21', ex: 'banca', kg: 27, sets: 4, reps: 10 },
    { date: '2026-09-21', ex: 'inclinado', kg: 15, sets: 4, reps: 10 },
    { date: '2026-09-21', ex: 'triceps', kg: 20, sets: 4, reps: 10 },
    { date: '2026-09-21', ex: 'militar', kg: 11.25, sets: 4, reps: 10 },
    { date: '2026-09-22', ex: 'dominadas', kg: null, sets: 4, reps: 8, band: 'Morada' },
    { date: '2026-09-22', ex: 'remoPolea', kg: 24, sets: 4, reps: 10 },
    { date: '2026-09-22', ex: 'curl', kg: 10, sets: 3, reps: 10 },
    { date: '2026-09-22', ex: 'laterales', kg: 8, sets: 4, reps: 10 },
    { date: '2026-09-24', ex: 'sentadilla', kg: 22, sets: 4, reps: 10 },
    { date: '2026-09-24', ex: 'pmr', kg: 22, sets: 4, reps: 10 },
    { date: '2026-09-24', ex: 'hip', kg: 22, sets: 4, reps: 10 },
    { date: '2026-09-24', ex: 'gemelos', kg: 20, sets: 4, reps: 15 },
    { date: '2026-10-19', ex: 'banca', kg: 20, sets: 4, reps: 10 },
    { date: '2026-10-19', ex: 'inclinado', kg: 10, sets: 4, reps: 10 },
    { date: '2026-10-19', ex: 'triceps', kg: 15, sets: 4, reps: 10 },
    { date: '2026-10-19', ex: 'militar', kg: 10, sets: 4, reps: 12 },
    { date: '2026-10-21', ex: 'dominadas', kg: null, sets: 4, reps: 8, band: 'Morada' },
    { date: '2026-10-21', ex: 'remoPolea', kg: 24, sets: 4, reps: 12 },
    { date: '2026-10-21', ex: 'curl', kg: 11.5, sets: 3, reps: 10 },
    { date: '2026-10-21', ex: 'laterales', kg: 8, sets: 3, reps: 10 },
    { date: '2026-11-14', ex: 'banca', kg: 22, sets: 4, reps: 10 },
    { date: '2026-11-14', ex: 'inclinado', kg: 10, sets: 4, reps: 10 },
    { date: '2026-11-14', ex: 'triceps', kg: 15, sets: 4, reps: 10 },
    { date: '2026-11-14', ex: 'militar', kg: 10, sets: 4, reps: 10 },
    { date: '2026-11-18', ex: 'dominadas', kg: null, sets: 4, reps: 8, band: 'Morada' },
    { date: '2026-11-18', ex: 'remoPolea', kg: 28, sets: 4, reps: 10 },
    { date: '2026-11-18', ex: 'curl', kg: 10, sets: 3, reps: 10 },
    { date: '2026-11-18', ex: 'laterales', kg: 8, sets: 3, reps: 10 },
  ];

  // Niveles de dominadas: banda → sin banda → con lastre (mochila con discos o cinturón)
  const BANDS = ['Morada', 'Más delgada', 'Sin banda', 'Lastre 2,5 kg', 'Lastre 5 kg', 'Lastre 7,5 kg', 'Lastre 10 kg'];
  // Partida real (S1, 11-dic-2026: sin banda × 8, RIR 2) y meta a 6 meses
  const DOM_START = { level: 'Sin banda', reps: 8 };
  const DOM_GOAL = { level: 'Lastre 5 kg', reps: 8 };

  return { START_DATE, TOTAL_WEEKS, EX, SESSIONS, MESOS, HABITS, HISTORY, BANDS, DOM_START, DOM_GOAL, TRAVEL_DEFAULT, TRAVEL_ROUTINES, TRAVEL_MAP };
})();
