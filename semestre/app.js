/* =========================================================
   Mi Semestre · gestor académico
   schema academico · datos privados por usuario (auth.uid)
   ========================================================= */

const CFG = {
  url: "https://qflopcnipzecycjopulg.supabase.co",
  key: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFmbG9wY25pcHplY3ljam9wdWxnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ5NDY5OTIsImV4cCI6MjExMDUyMjk5Mn0.daZChfRPz-YS3ZfTR_VV9nQoFFq_CVFotL424Zp5shs",
  schema: "academico"
};

/* ---------------- iconos ---------------- */
const ICO = {
  hoy: `<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>`,
  tareas: `<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M8 9h8M8 13h8M8 17h5"/>`,
  entregas: `<path d="M12 16V4"/><path d="M7 9l5-5 5 5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>`,
  materias: `<path d="M4 5a2 2 0 0 1 2-2h13v18H6a2 2 0 0 1-2-2V5z"/><path d="M8 3v18"/>`,
  examenes: `<circle cx="12" cy="9" r="5"/><path d="M8.5 13.5 7 22l5-3 5 3-1.5-8.5"/>`,
  horario: `<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>`,
  reloj: `<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>`,
  alerta: `<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>`,
  promedio: `<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>`,
  calendario: `<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>`,
  mas: `<path d="M12 5v14M5 12h14"/>`,
  editar: `<path d="M4 20h4l10-10-4-4L4 16v4z"/><path d="m14.5 5.5 4 4"/>`,
  borrar: `<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M6 6l1 14h10l1-14"/><path d="M10 11v5M14 11v5"/>`,
  check: `<path d="M20 6 9 17l-5-5"/>`,
  ver: `<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>`,
  refrescar: `<path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/>`
};
const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;

/* ---------------- secciones ---------------- */
const SECCIONES = {
  hoy:      { titulo: "Hoy",       sub: "Tu día en un vistazo.",                  eyebrow: "Mi semestre", icono: "hoy" },
  tareas:   { titulo: "Tareas",    sub: "Lo que tienes que entregar.",            eyebrow: "Trabajo",     icono: "tareas" },
  entregas: { titulo: "Entregas",  sub: "Registro de lo que ya entregaste.",      eyebrow: "Historial",   icono: "entregas" },
  materias: { titulo: "Materias",  sub: "Tus clases de este semestre.",            eyebrow: "Catálogo",    icono: "materias" },
  examenes: { titulo: "Exámenes",  sub: "Fechas, temas y calificaciones.",        eyebrow: "Evaluación",  icono: "examenes" },
  horario:  { titulo: "Horario",   sub: "Tus clases de la semana.",               eyebrow: "Semana",      icono: "horario" }
};

const SECCIONES_PROFE = {
  resumen:     { titulo: "Resumen",     sub: "Vista general de tus estudiantes.",        eyebrow: "Profesor", icono: "promedio" },
  estudiantes: { titulo: "Estudiantes", sub: "Promedios, entregas y estado de cada uno.", eyebrow: "Grupo",    icono: "materias" }
};

const COLORES = [
  ["#6366f1", "Índigo"], ["#f59e0b", "Ámbar"], ["#10b981", "Verde"],
  ["#0ea5e9", "Cielo"], ["#ec4899", "Rosa"], ["#8b5cf6", "Violeta"],
  ["#ef4444", "Rojo"], ["#14b8a6", "Turquesa"]
];
const DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
const TIPOS = ["tarea", "proyecto", "lectura", "practica"];
const PRIORIDADES = ["baja", "media", "alta"];

/* ---------------- formularios ---------------- */
const hoyISO = () => new Date().toLocaleDateString("en-CA");
const addDias = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString("en-CA"); };
const humano = (v) => { if (!v) return "—"; const s = String(v).replace(/_/g, " "); return s.charAt(0).toUpperCase() + s.slice(1); };

const FORMULARIOS = {
  materias: {
    tabla: "materias", singular: "materia",
    campos: [
      { k: "nombre",   t: "Nombre", req: true, max: 80 },
      { k: "profesor", t: "Profesor" },
      { k: "salon",    t: "Salón" },
      { k: "color",    t: "Color", tipo: "color", defecto: "#6366f1" },
      { k: "creditos", t: "Créditos", tipo: "number", min: 0, maxv: 30, step: 1 }
    ]
  },
  tareas: {
    tabla: "tareas", singular: "tarea",
    campos: [
      { k: "titulo",        t: "Título", req: true, max: 160 },
      { k: "materia_id",    t: "Materia", tipo: "select", req: true, fuente: "materias" },
      { k: "descripcion",   t: "Descripción", tipo: "textarea" },
      { k: "tipo",          t: "Tipo", tipo: "select", req: true, opciones: TIPOS, defecto: "tarea" },
      { k: "prioridad",     t: "Prioridad", tipo: "select", req: true, opciones: PRIORIDADES, defecto: "media" },
      { k: "fecha_entrega", t: "Fecha de entrega", tipo: "date", req: true, defecto: () => addDias(3) },
      { k: "estado",        t: "Estado", tipo: "select", req: true, opciones: ["pendiente", "entregada"], defecto: "pendiente" }
    ]
  },
  examenes: {
    tabla: "examenes", singular: "examen",
    campos: [
      { k: "titulo",       t: "Título", req: true, max: 120 },
      { k: "materia_id",   t: "Materia", tipo: "select", req: true, fuente: "materias" },
      { k: "fecha",        t: "Fecha", tipo: "date", req: true, defecto: hoyISO },
      { k: "calificacion", t: "Calificación (0–10)", tipo: "number", min: 0, maxv: 10, step: "0.1" },
      { k: "temas",        t: "Temas", tipo: "textarea" }
    ]
  },
  horario: {
    tabla: "horario", singular: "clase",
    campos: [
      { k: "materia_id", t: "Materia", tipo: "select", req: true, fuente: "materias" },
      { k: "dia",        t: "Día", tipo: "select", req: true, numerico: true, opciones: DIAS.map((d, i) => ({ v: String(i + 1), t: d })) },
      { k: "inicio",     t: "Hora de inicio", tipo: "time", req: true, defecto: "07:00" },
      { k: "fin",        t: "Hora de fin", tipo: "time", req: true, defecto: "08:30" },
      { k: "salon",      t: "Salón" }
    ]
  }
};

/* ---------------- estado ---------------- */
const datos = { perfiles: [], materias: [], tareas: [], entregas: [], examenes: [], horario: [] };
let pestaña = "hoy";
let filtroTareas = "todas";
let cargando = true;
let error = null;
let actualizado = null;
let realtimeActivo = false;
let formActual = null;
let navLista = false;
let animarEntrada = true;
let timerRefresco = null;
let toastPendiente = false;
let ultimaAccionPropia = 0;
let rol = "alumno";
let miPerfil = null;

let sb = null;
let sesion = null;
let canalRT = null;
let canalPolling = null;

/* ---------------- utilidades ---------------- */
const $ = (s) => document.querySelector(s);
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function fechaCorta(f) {
  if (!f) return "—";
  const d = new Date(String(f).slice(0, 10) + "T00:00:00");
  return d.toLocaleDateString("es-MX", { day: "numeric", month: "short" });
}
function fechaLarga(f) {
  if (!f) return "—";
  const d = new Date(String(f).slice(0, 10) + "T00:00:00");
  return d.toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" });
}
function horaCorta(t) {
  if (!t) return "";
  return String(t).slice(0, 5);
}
function diasHasta(f) {
  if (!f) return null;
  const h = new Date(); h.setHours(0, 0, 0, 0);
  const d = new Date(String(f).slice(0, 10) + "T00:00:00");
  return Math.round((d - h) / 86400000);
}
function etiquetaFecha(f) {
  const d = diasHasta(f);
  if (d === null) return "";
  if (d < 0) return `hace ${Math.abs(d)} d`;
  if (d === 0) return "hoy";
  if (d === 1) return "mañana";
  return `en ${d} d`;
}
const iniciales = (n) => {
  const p = String(n || "").trim().split(/\s+/).filter(Boolean);
  return ((p[0]?.[0] || "") + (p.length > 1 ? p[p.length - 1][0] : "")).toUpperCase();
};
const hoyDia = () => new Date().getDay() || 7;
const nombreDia = () => DIAS[hoyDia() - 1];

function materiaPorId(id) {
  return datos.materias.find((m) => m.id === id) || null;
}
function colorDe(id) {
  const m = materiaPorId(id);
  return m && m.color ? m.color : "#6366f1";
}
function nombreMateria(id) {
  const m = materiaPorId(id);
  return m ? m.nombre : "Sin materia";
}
function entregaDe(tareaId) {
  return datos.entregas.find((e) => e.tarea_id === tareaId) || null;
}
function promedioExamenes() {
  const notas = datos.examenes.filter((e) => e.calificacion !== null && e.calificacion !== undefined).map((e) => Number(e.calificacion));
  if (!notas.length) return null;
  return notas.reduce((a, b) => a + b, 0) / notas.length;
}
function promedioMateria(id) {
  const notas = datos.examenes.filter((e) => e.materia_id === id && e.calificacion !== null && e.calificacion !== undefined).map((e) => Number(e.calificacion));
  if (!notas.length) return null;
  return notas.reduce((a, b) => a + b, 0) / notas.length;
}
const fmtNota = (n) => (n === null || n === undefined ? "—" : Number(n).toFixed(1));

/* ---------------- roles y alumnos ---------------- */
const secs = () => (rol === "profesor" ? SECCIONES_PROFE : SECCIONES);
const perfilDe = (uid) => (datos.perfiles || []).find((p) => p.user_id === uid) || null;
const alumnos = () => (datos.perfiles || []).filter((p) => p.rol === "alumno");

function actualizarRol() {
  const uid = sesion && sesion.user ? sesion.user.id : null;
  miPerfil = perfilDe(uid);
  const nuevo = miPerfil && miPerfil.rol === "profesor" ? "profesor" : "alumno";
  if (nuevo !== rol) { rol = nuevo; navLista = false; }
}

function datosDe(uid) {
  return {
    materias: datos.materias.filter((m) => m.user_id === uid),
    tareas: datos.tareas.filter((t) => t.user_id === uid),
    examenes: datos.examenes.filter((e) => e.user_id === uid),
    entregas: datos.entregas.filter((e) => e.user_id === uid)
  };
}

function promedioAlumno(uid) {
  const notas = datos.examenes
    .filter((e) => e.user_id === uid && e.calificacion !== null && e.calificacion !== undefined)
    .map((e) => Number(e.calificacion));
  if (!notas.length) return null;
  return notas.reduce((a, b) => a + b, 0) / notas.length;
}

function pendientesAlumno(uid) {
  return datos.tareas.filter((t) => t.user_id === uid && t.estado === "pendiente").length;
}

function estadoAlumno(prom) {
  if (prom === null || prom === undefined) return { txt: "Sin notas", cls: "b-pendiente" };
  return prom >= 6 ? { txt: "Aprobado", cls: "b-entregada" } : { txt: "Reprobado", cls: "b-atrasada" };
}

/* ---------------- API ---------------- */
function cabeceras(extra = {}) {
  const jwt = sesion && sesion.access_token ? sesion.access_token : CFG.key;
  return {
    apikey: CFG.key,
    Authorization: `Bearer ${jwt}`,
    "Accept-Profile": CFG.schema,
    "Content-Profile": CFG.schema,
    ...extra
  };
}

async function pedir(tabla) {
  const res = await fetch(`${CFG.url}/rest/v1/${tabla}?select=*`, { headers: cabeceras() });
  if (!res.ok) throw new Error(`${tabla}: HTTP ${res.status} · ${(await res.text()).slice(0, 160)}`);
  return res.json();
}

async function mensajeError(res) {
  try {
    const j = await res.json();
    return [j.message, j.details, j.hint].filter(Boolean).join(" · ") || `HTTP ${res.status}`;
  } catch (_) { return `HTTP ${res.status}`; }
}

async function insertar(tabla, payload) {
  const res = await fetch(`${CFG.url}/rest/v1/${tabla}`, {
    method: "POST",
    headers: cabeceras({ "Content-Type": "application/json", Prefer: "return=minimal" }),
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error(await mensajeError(res));
}

async function actualizar(tabla, id, payload) {
  const res = await fetch(`${CFG.url}/rest/v1/${tabla}?id=eq.${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: cabeceras({ "Content-Type": "application/json", Prefer: "return=minimal" }),
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error(await mensajeError(res));
}

async function borrarFila(tabla, id) {
  const res = await fetch(`${CFG.url}/rest/v1/${tabla}?id=eq.${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: cabeceras({ Prefer: "return=minimal" })
  });
  if (!res.ok) throw new Error(await mensajeError(res));
}

/* ---------------- carga ---------------- */
async function cargarTodo(esRefresco = false) {
  if (esRefresco) { bloquearBoton(true); }
  else { cargando = true; error = null; pintar(); }

  try {
    const nombres = Object.keys(datos);
    const resultados = await Promise.all(nombres.map(pedir));
    nombres.forEach((n, i) => { datos[n] = resultados[i]; });
    error = null;
    actualizado = new Date();
  } catch (e) {
    error = e.message || String(e);
  }

  cargando = false;
  actualizarRol();
  if (rol === "profesor" && !SECCIONES_PROFE[pestaña]) pestaña = "resumen";
  if (rol === "alumno" && !SECCIONES[pestaña]) pestaña = "hoy";

  animarEntrada = !esRefresco;
  pintar();
  animarEntrada = false;
}

function bloquearBoton(activo) {
  const btn = $("#refrescar");
  if (!btn) return;
  btn.disabled = activo;
  btn.querySelector("svg").classList.toggle("spin", activo);
}

/* ---------------- pintado ---------------- */
function pintar() {
  pintarNav();
  pintarCabecera();
  pintarLive();

  $("#aviso").innerHTML = error
    ? `<div class="error"><strong>No se pudieron cargar tus datos</strong><code>${esc(error)}</code></div>`
    : "";

  if (cargando) {
    $("#vista").innerHTML = `<div class="card"><p class="muted" style="padding:30px 0;text-align:center">Cargando tu semestre…</p></div>`;
    return;
  }
  if (error && !datos.materias.length) { $("#vista").innerHTML = ""; return; }

  if (rol === "profesor") {
    if (pestaña === "estudiantes") pintarProfeEstudiantes();
    else pintarProfeResumen();
  } else {
    if (pestaña === "hoy") pintarHoy();
    if (pestaña === "tareas") pintarTareas();
    if (pestaña === "entregas") pintarEntregas();
    if (pestaña === "materias") pintarMaterias();
    if (pestaña === "examenes") pintarExamenes();
    if (pestaña === "horario") pintarHorario();
  }

  bloquearBoton(false);
}

function pintarNav() {
  const definicion = secs();
  if (!navLista) {
    $("#nav").innerHTML = Object.entries(definicion).map(([k, v]) => `
      <button class="nav-item" data-tab="${k}" aria-current="false">
        ${svg(ICO[v.icono])}
        <span>${v.titulo}</span>
        <span class="count" data-count="${k}">—</span>
      </button>`).join("");
    navLista = true;
  }

  const conteos = rol === "profesor"
    ? { resumen: null, estudiantes: alumnos().length }
    : {
        hoy: null,
        tareas: datos.tareas.filter((t) => t.estado === "pendiente").length,
        entregas: datos.entregas.length,
        materias: datos.materias.length,
        examenes: datos.examenes.length,
        horario: datos.horario.length
      };

  document.querySelectorAll(".nav-item").forEach((btn) => {
    const k = btn.dataset.tab;
    btn.setAttribute("aria-current", k === pestaña ? "page" : "false");
    const c = btn.querySelector("[data-count]");
    if (c) {
      const n = conteos[k];
      c.textContent = n === null ? "—" : n;
      c.style.display = n === null ? "none" : "";
    }
  });
}

function pintarCabecera() {
  const s = secs()[pestaña] || secs().resumen || SECCIONES.hoy;
  $("#eyebrow").textContent = s.eyebrow;
  $("#page-title").textContent = s.titulo;
  $("#page-sub").textContent = (rol === "alumno" && pestaña === "hoy") ? fechaLarga(hoyISO()) : s.sub;
  $("#updated").textContent = actualizado
    ? "Actualizado " + actualizado.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" })
    : "";
}

function pintarLive() {
  const dot = $("#live .dot");
  const txt = $("#live-txt");
  if (!dot) return;
  dot.className = "dot " + (error ? "err" : cargando ? "load" : "");
  txt.textContent = error ? "Sin conexión" : cargando ? "Conectando…" : realtimeActivo ? "En vivo" : "Supabase";
}

/* ---------------- Hoy ---------------- */
function pintarHoy() {
  const nombre = (miPerfil && miPerfil.nombre) || (sesion?.user?.user_metadata?.nombre) || "estudiante";
  const saludo = new Date().getHours() < 12 ? "Buenos días" : new Date().getHours() < 19 ? "Buenas tardes" : "Buenas noches";

  const pendientes = datos.tareas.filter((t) => t.estado === "pendiente");
  const atrasadas = pendientes.filter((t) => diasHasta(t.fecha_entrega) < 0);
  const semana = pendientes.filter((t) => { const d = diasHasta(t.fecha_entrega); return d >= 0 && d <= 7; });
  const prom = promedioExamenes();

  const proximas = [...pendientes].sort((a, b) => String(a.fecha_entrega).localeCompare(String(b.fecha_entrega))).slice(0, 5);
  const clasesHoy = datos.horario.filter((h) => Number(h.dia) === hoyDia()).sort((a, b) => String(a.inicio).localeCompare(String(b.inicio)));
  const proximosEx = datos.examenes.filter((e) => diasHasta(e.fecha) >= 0).sort((a, b) => String(a.fecha).localeCompare(String(b.fecha))).slice(0, 3);

  const totalT = datos.tareas.length;
  const hechasT = datos.tareas.filter((t) => t.estado === "entregada").length;
  const pct = totalT ? Math.round((hechasT / totalT) * 100) : 0;
  const R = 54, C = 2 * Math.PI * R;

  const materiasConNota = datos.materias
    .map((m) => ({ m, p: promedioMateria(m.id) }))
    .filter((x) => x.p !== null)
    .sort((a, b) => b.p - a.p);

  $("#vista").innerHTML = `
    <section class="hero">
      <div>
        <span class="hero-badge"><span class="dot-mini"></span> ${esc(nombreDia())} · ${esc(fechaCorta(hoyISO()))}</span>
        <h2>${saludo}, ${esc(nombre)}.</h2>
        <p>Tienes <strong>${pendientes.length} tareas pendientes</strong>${atrasadas.length ? ` y <strong>${atrasadas.length} atrasada${atrasadas.length === 1 ? "" : "s"}</strong>` : ""}. ${semana.length ? `Esta semana vencen <strong>${semana.length}</strong>.` : "Nada vence esta semana."}</p>
        <div class="hero-actions">
          <button class="btn primary" type="button" data-action="nuevo" data-tipo="tareas">${svg(ICO.mas)}<span>Nueva tarea</span></button>
          <button class="btn hero-ghost" type="button" data-tab-link="horario">${svg(ICO.horario)}<span>Ver horario</span></button>
        </div>
      </div>
      <div class="ring" aria-label="Avance del semestre">
        <svg viewBox="0 0 132 132">
          <circle class="bg" cx="66" cy="66" r="${R}"/>
          <circle class="fg" cx="66" cy="66" r="${R}" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct / 100)}"/>
        </svg>
        <div class="ring-center"><b>${pct}%</b><span>entregado</span></div>
      </div>
    </section>

    <section class="kpis">
      ${kpi("tareas", "Pendientes", pendientes.length, "tareas por entregar", "#efe9ff", "#6d28d9", "")}
      ${kpi("alerta", "Atrasadas", atrasadas.length, "requieren atención", "#fde3e3", "#b91c1c", atrasadas.length ? "warn" : "")}
      ${kpi("promedio", "Promedio", fmtNota(prom), "según tus exámenes", "#e2f8ef", "#047857", prom !== null ? "ok" : "")}
      ${kpi("calendario", "Próximo examen", proximosEx.length ? fechaCorta(proximosEx[0].fecha) : "—", proximosEx.length ? proximosEx[0].titulo : "sin exámenes próximos", "#fff2d6", "#b45309", "")}
    </section>

    <section class="grid-2">
      <div class="card">
        <div class="card-head"><h3>Próximas entregas</h3><span class="meta">${pendientes.length} pendientes</span></div>
        ${proximas.map((t) => `
          <div class="task-row">
            <span class="mdot" style="background:${esc(colorDe(t.materia_id))}"></span>
            <div class="tinfo"><b>${esc(t.titulo)}</b><small>${esc(nombreMateria(t.materia_id))} · ${esc(humano(t.tipo))}</small></div>
            <div class="tright"><span class="badge ${diasHasta(t.fecha_entrega) < 0 ? "b-atrasada" : "b-pendiente"}">${esc(etiquetaFecha(t.fecha_entrega))}</span><br><small class="muted">${fechaCorta(t.fecha_entrega)}</small></div>
          </div>`).join("") || `<p class="muted" style="font-size:12.5px">No tienes tareas pendientes. 🎉</p>`}
      </div>

      <div class="card">
        <div class="card-head"><h3>Clases de hoy</h3><span class="meta">${esc(nombreDia())}</span></div>
        ${clasesHoy.map((h) => `
          <div class="class-row">
            <div class="hour">${horaCorta(h.inicio)}<br><span class="muted" style="font-weight:500">${horaCorta(h.fin)}</span></div>
            <span class="mdot" style="background:${esc(colorDe(h.materia_id))}"></span>
            <div class="cinfo"><b>${esc(nombreMateria(h.materia_id))}</b><small>${esc(h.salon || "sin salón")}</small></div>
          </div>`).join("") || `<p class="muted" style="font-size:12.5px">Hoy no hay clases.</p>`}
      </div>
    </section>

    <section class="grid-2">
      <div class="card">
        <div class="card-head"><h3>Promedio por materia</h3><span class="meta">exámenes</span></div>
        ${materiasConNota.map(({ m, p }) => `
          <div class="mbar">
            <div class="mbar-top"><span><i class="mdot" style="background:${esc(m.color)}"></i>${esc(m.nombre)}</span><b>${p.toFixed(1)}</b></div>
            <div class="track"><div class="fill" style="width:${p * 10}%;background:${esc(m.color)}"></div></div>
          </div>`).join("") || `<p class="muted" style="font-size:12.5px">Aún no hay calificaciones.</p>`}
      </div>

      <div class="card">
        <div class="card-head"><h3>Próximos exámenes</h3><span class="meta">${proximosEx.length}</span></div>
        ${proximosEx.map((e) => `
          <div class="task-row">
            <span class="mdot" style="background:${esc(colorDe(e.materia_id))}"></span>
            <div class="tinfo"><b>${esc(e.titulo)}</b><small>${esc(nombreMateria(e.materia_id))}</small></div>
            <div class="tright"><span class="badge b-pendiente">${esc(etiquetaFecha(e.fecha))}</span><br><small class="muted">${fechaCorta(e.fecha)}</small></div>
          </div>`).join("") || `<p class="muted" style="font-size:12.5px">Sin exámenes próximos.</p>`}
      </div>
    </section>`;
}

function kpi(icono, etiqueta, valor, pista, bg, fg, clase = "") {
  return `
    <article class="kpi ${clase}" style="--kpi-bg:${bg};--kpi-fg:${fg}">
      <div class="kpi-top">
        <span class="chip">${svg(ICO[icono])}</span>
        <span class="lbl">${esc(etiqueta)}</span>
      </div>
      <div class="val">${typeof valor === "number" ? valor : valor}</div>
      <div class="hint">${esc(pista)}</div>
    </article>`;
}

/* ---------------- Tareas ---------------- */
function pintarTareas() {
  const lista = datos.tareas
    .filter((t) => filtroTareas === "todas" ? true : filtroTareas === "pendientes" ? t.estado === "pendiente" : t.estado === "entregada")
    .sort((a, b) => {
      if (a.estado !== b.estado) return a.estado === "pendiente" ? -1 : 1;
      return String(a.fecha_entrega).localeCompare(String(b.fecha_entrega));
    });

  $("#vista").innerHTML = `
    <div class="view-top">
      <div class="chips">
        ${[["todas", "Todas"], ["pendientes", "Pendientes"], ["entregadas", "Entregadas"]].map(([v, t]) => `
          <button class="chip-btn" data-filtro="${v}" aria-pressed="${filtroTareas === v}">${t}</button>`).join("")}
      </div>
      <button class="btn primary" type="button" data-action="nuevo" data-tipo="tareas">${svg(ICO.mas)}<span>Nueva tarea</span></button>
    </div>

    <div class="panel">
      <div class="panel-head">
        <div><strong style="font-size:13px">${lista.length} tarea${lista.length === 1 ? "" : "s"}</strong> <span class="muted" style="font-size:12px">· ${esc(filtroTareas)}</span></div>
        <span class="meta muted" style="font-size:11px">Ordenadas por fecha</span>
      </div>
      <div class="table-scroll">
        <table>
          <thead><tr>
            <th>Tarea</th><th>Materia</th><th>Entrega</th><th>Prioridad</th><th>Estado</th><th></th>
          </tr></thead>
          <tbody>
            ${lista.map((t) => {
              const atrasada = t.estado === "pendiente" && diasHasta(t.fecha_entrega) < 0;
              return `<tr class="${animarEntrada ? "row-in" : ""}">
                <td class="title-cell"><b>${esc(t.titulo)}</b><small>${esc(humano(t.tipo))}${t.descripcion ? " · " + esc(t.descripcion) : ""}</small></td>
                <td><span class="materia-cell"><i style="background:${esc(colorDe(t.materia_id))}"></i>${esc(nombreMateria(t.materia_id))}</span></td>
                <td><span class="${atrasada ? "low" : ""}" style="${atrasada ? "color:var(--bad);font-weight:700" : ""}">${fechaCorta(t.fecha_entrega)}</span><br><small class="muted">${esc(etiquetaFecha(t.fecha_entrega))}</small></td>
                <td><span class="badge b-${esc(t.prioridad)}">${esc(humano(t.prioridad))}</span></td>
                <td><span class="badge ${t.estado === "entregada" ? "b-entregada" : atrasada ? "b-atrasada" : "b-pendiente"}">${atrasada ? "Atrasada" : esc(humano(t.estado))}</span></td>
                <td class="acciones">
                  ${t.estado === "pendiente" ? `<button class="icon-btn" data-action="entregar" data-id="${esc(t.id)}" title="Marcar como entregada">${svg(ICO.check)}</button>` : ""}
                  <button class="icon-btn" data-action="editar" data-tipo="tareas" data-id="${esc(t.id)}" title="Editar">${svg(ICO.editar)}</button>
                  <button class="icon-btn danger" data-action="borrar" data-tipo="tareas" data-id="${esc(t.id)}" title="Eliminar">${svg(ICO.borrar)}</button>
                </td>
              </tr>`;
            }).join("") || `<tr><td colspan="6"><div class="empty">No hay tareas en este filtro.</div></td></tr>`}
          </tbody>
        </table>
      </div>
    </div>`;
}

/* ---------------- Entregas ---------------- */
function pintarEntregas() {
  const lista = [...datos.entregas].sort((a, b) => String(b.fecha_entrega).localeCompare(String(a.fecha_entrega)));

  $("#vista").innerHTML = `
    <div class="panel">
      <div class="panel-head">
        <div><strong style="font-size:13px">${lista.length} entrega${lista.length === 1 ? "" : "s"}</strong></div>
        <span class="meta muted" style="font-size:11px">Lo que ya registraste</span>
      </div>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Fecha</th><th>Tarea</th><th>Materia</th><th>Comentario</th><th></th></tr></thead>
          <tbody>
            ${lista.map((e) => {
              const t = datos.tareas.find((x) => x.id === e.tarea_id);
              return `<tr class="${animarEntrada ? "row-in" : ""}">
                <td><span class="muted">${fechaCorta(e.fecha_entrega)}</span><br><small class="muted">${esc(etiquetaFecha(String(e.fecha_entrega).slice(0, 10)))}</small></td>
                <td class="title-cell"><b>${esc(t ? t.titulo : "Tarea eliminada")}</b></td>
                <td>${t ? `<span class="materia-cell"><i style="background:${esc(colorDe(t.materia_id))}"></i>${esc(nombreMateria(t.materia_id))}</span>` : "—"}</td>
                <td class="muted" style="max-width:38ch">${esc(e.comentario || "—")}</td>
                <td class="acciones"><button class="icon-btn danger" data-action="borrar" data-tipo="entregas" data-id="${esc(e.id)}" title="Eliminar">${svg(ICO.borrar)}</button></td>
              </tr>`;
            }).join("") || `<tr><td colspan="5"><div class="empty">Todavía no has registrado entregas.<br>Marca una tarea con el check ✓.</div></td></tr>`}
          </tbody>
        </table>
      </div>
    </div>`;
}

/* ---------------- Materias ---------------- */
function pintarMaterias() {
  $("#vista").innerHTML = `
    <div class="view-top">
      <div class="muted" style="font-size:12.5px">${datos.materias.length} materias · ${datos.horario.length} clases por semana</div>
      <button class="btn primary" type="button" data-action="nuevo" data-tipo="materias">${svg(ICO.mas)}<span>Nueva materia</span></button>
    </div>
    <div class="materias-grid">
      ${datos.materias.map((m) => {
        const tareas = datos.tareas.filter((t) => t.materia_id === m.id);
        const hechas = tareas.filter((t) => t.estado === "entregada").length;
        const prom = promedioMateria(m.id);
        return `<article class="materia-card" style="--mc:${esc(m.color)}">
          <div class="mc-actions">
            <button class="icon-btn" data-action="editar" data-tipo="materias" data-id="${esc(m.id)}" title="Editar">${svg(ICO.editar)}</button>
            <button class="icon-btn danger" data-action="borrar" data-tipo="materias" data-id="${esc(m.id)}" title="Eliminar">${svg(ICO.borrar)}</button>
          </div>
          <div class="mc-head">
            <span class="mc-dot">${esc(iniciales(m.nombre))}</span>
            <div class="mc-title"><b>${esc(m.nombre)}</b><small>${esc(m.profesor || "sin profesor")}${m.salon ? " · " + esc(m.salon) : ""}</small></div>
          </div>
          <div class="mc-stats">
            <div><b>${hechas}/${tareas.length}</b>Tareas</div>
            <div><b>${fmtNota(prom)}</b>Promedio</div>
            <div><b>${m.creditos ?? "—"}</b>Créditos</div>
          </div>
        </article>`;
      }).join("") || `<div class="empty">Aún no tienes materias. Crea la primera.</div>`}
    </div>`;
}

/* ---------------- Exámenes ---------------- */
function pintarExamenes() {
  const lista = [...datos.examenes].sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
  const prom = promedioExamenes();

  $("#vista").innerHTML = `
    <div class="view-top">
      <div class="muted" style="font-size:12.5px">Promedio general: <strong style="color:var(--ink)">${fmtNota(prom)}</strong></div>
      <button class="btn primary" type="button" data-action="nuevo" data-tipo="examenes">${svg(ICO.mas)}<span>Nuevo examen</span></button>
    </div>
    <div class="panel">
      <div class="table-scroll">
        <table>
          <thead><tr><th>Fecha</th><th>Examen</th><th>Materia</th><th>Calificación</th><th>Temas</th><th></th></tr></thead>
          <tbody>
            ${lista.map((e) => {
              const nota = e.calificacion === null || e.calificacion === undefined ? null : Number(e.calificacion);
              const clase = nota === null ? "b-pendiente" : nota >= 9 ? "b-entregada" : nota >= 7 ? "b-media" : "b-atrasada";
              return `<tr class="${animarEntrada ? "row-in" : ""}">
                <td><span class="muted">${fechaCorta(e.fecha)}</span><br><small class="muted">${esc(etiquetaFecha(e.fecha))}</small></td>
                <td class="title-cell"><b>${esc(e.titulo)}</b></td>
                <td><span class="materia-cell"><i style="background:${esc(colorDe(e.materia_id))}"></i>${esc(nombreMateria(e.materia_id))}</span></td>
                <td><span class="badge ${clase}">${nota === null ? "Pendiente" : fmtNota(nota)}</span></td>
                <td class="muted" style="max-width:30ch">${esc(e.temas || "—")}</td>
                <td class="acciones">
                  <button class="icon-btn" data-action="editar" data-tipo="examenes" data-id="${esc(e.id)}" title="Editar">${svg(ICO.editar)}</button>
                  <button class="icon-btn danger" data-action="borrar" data-tipo="examenes" data-id="${esc(e.id)}" title="Eliminar">${svg(ICO.borrar)}</button>
                </td>
              </tr>`;
            }).join("") || `<tr><td colspan="6"><div class="empty">Aún no registras exámenes.</div></td></tr>`}
          </tbody>
        </table>
      </div>
    </div>`;
}

/* ---------------- Horario ---------------- */
function pintarHorario() {
  const dias = [1, 2, 3, 4, 5];
  $("#vista").innerHTML = `
    <div class="view-top">
      <div class="muted" style="font-size:12.5px">${datos.horario.length} clases a la semana</div>
      <button class="btn primary" type="button" data-action="nuevo" data-tipo="horario">${svg(ICO.mas)}<span>Agregar clase</span></button>
    </div>
    <div class="week-wrap">
      <div class="week">
        ${dias.map((d) => {
          const clases = datos.horario.filter((h) => Number(h.dia) === d).sort((a, b) => String(a.inicio).localeCompare(String(b.inicio)));
          return `<div class="day-col">
            <div class="day-head"><b>${DIAS[d - 1]}</b><span>${clases.length} clase${clases.length === 1 ? "" : "s"}</span></div>
            ${clases.map((h) => `
              <div class="class-card" style="--cc:${esc(colorDe(h.materia_id))}">
                <span class="ct">${horaCorta(h.inicio)} – ${horaCorta(h.fin)}</span>
                <span class="cn">${esc(nombreMateria(h.materia_id))}</span>
                <span class="cs">${esc(h.salon || "sin salón")}</span>
                <button class="icon-btn danger del" data-action="borrar" data-tipo="horario" data-id="${esc(h.id)}" title="Quitar clase">${svg(ICO.borrar)}</button>
              </div>`).join("") || `<div class="day-empty">Sin clases</div>`}
          </div>`;
        }).join("")}
      </div>
    </div>`;
}

/* ---------------- vistas del profesor ---------------- */
function pintarProfeResumen() {
  const al = alumnos();
  const filas = al.map((a) => ({ a, prom: promedioAlumno(a.user_id), pend: pendientesAlumno(a.user_id) }));
  const conNota = filas.filter((f) => f.prom !== null);
  const promGeneral = conNota.length ? conNota.reduce((s, f) => s + f.prom, 0) / conNota.length : null;
  const reprobados = filas.filter((f) => f.prom !== null && f.prom < 6);
  const aprobados = filas.filter((f) => f.prom !== null && f.prom >= 6);
  const pendientes = datos.tareas.filter((t) => t.estado === "pendiente").length;
  const pct = al.length ? Math.round((aprobados.length / al.length) * 100) : 0;
  const R = 54, C = 2 * Math.PI * R;
  const ordenados = [...filas].sort((a, b) => (b.prom ?? -1) - (a.prom ?? -1));
  const max = Math.max(1, ...filas.map((f) => f.prom || 0));
  const enRiesgo = [...reprobados].sort((a, b) => a.prom - b.prom);
  const ultimas = [...datos.entregas]
    .sort((a, b) => String(b.fecha_entrega).localeCompare(String(a.fecha_entrega)))
    .slice(0, 5);

  const nombre = (miPerfil && miPerfil.nombre) || "profesor";

  $("#vista").innerHTML = `
    <section class="hero">
      <div>
        <span class="hero-badge"><span class="dot-mini"></span> ${esc(nombreDia())} · ${esc(fechaCorta(hoyISO()))}</span>
        <h2>Hola, ${esc(nombre)}.</h2>
        <p><strong>${al.length} estudiantes</strong> en tu grupo. ${reprobados.length ? `Hay <strong>${reprobados.length} reprobado${reprobados.length === 1 ? "" : "s"}</strong> que necesitan apoyo.` : "Todos van aprobando."} ${pendientes} entregas pendientes en total.</p>
      </div>
      <div class="ring" aria-label="Porcentaje de aprobados">
        <svg viewBox="0 0 132 132">
          <circle class="bg" cx="66" cy="66" r="${R}"/>
          <circle class="fg" cx="66" cy="66" r="${R}" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct / 100)}" style="stroke:var(--mint)"/>
        </svg>
        <div class="ring-center"><b>${pct}%</b><span>aprobados</span></div>
      </div>
    </section>

    <section class="kpis">
      ${kpi("materias", "Estudiantes", al.length, "en tu grupo", "#efe9ff", "#6d28d9", "")}
      ${kpi("promedio", "Promedio general", fmtNota(promGeneral), "sobre 10", "#e2f8ef", "#047857", "")}
      ${kpi("alerta", "Reprobados", reprobados.length, "promedio menor a 6", "#fde3e3", "#b91c1c", reprobados.length ? "warn" : "")}
      ${kpi("tareas", "Entregas pendientes", pendientes, "de todo el grupo", "#fff2d6", "#b45309", "")}
    </section>

    <section class="grid-2">
      <div class="card">
        <div class="card-head"><h3>Promedio por estudiante</h3><span class="meta">${al.length} alumnos</span></div>
        ${ordenados.map(({ a, prom }) => `
          <div class="mbar">
            <div class="mbar-top"><span>${esc(a.nombre)}</span><b>${fmtNota(prom)}</b></div>
            <div class="track"><div class="fill" style="width:${prom !== null ? prom * 10 : 0}%;background:${prom !== null && prom < 6 ? "var(--bad)" : "var(--mint)"}"></div></div>
          </div>`).join("") || `<p class="muted" style="font-size:12.5px">Aún no hay estudiantes.</p>`}
      </div>

      <div class="card">
        <div class="card-head"><h3>En riesgo</h3><span class="meta">${enRiesgo.length}</span></div>
        ${enRiesgo.map(({ a, prom, pend }) => `
          <div class="task-row">
            <span class="avatar" style="width:30px;height:30px;font-size:10px;background:var(--bad-soft);color:var(--bad)">${esc(iniciales(a.nombre))}</span>
            <div class="tinfo"><b>${esc(a.nombre)}</b><small>${pend} pendiente${pend === 1 ? "" : "s"}</small></div>
            <div class="tright"><span class="badge b-atrasada">${fmtNota(prom)}</span></div>
          </div>`).join("") || `<p class="muted" style="font-size:12.5px">Nadie está reprobando. 🎉</p>`}
      </div>
    </section>

    <div class="card">
      <div class="card-head"><h3>Últimas entregas del grupo</h3><span class="meta">${ultimas.length}</span></div>
      ${ultimas.map((e) => {
        const t = datos.tareas.find((x) => x.id === e.tarea_id);
        const p = perfilDe(e.user_id);
        return `<div class="task-row">
          <span class="mdot" style="background:var(--mint)"></span>
          <div class="tinfo"><b>${esc(p ? p.nombre : "Alumno")}</b><small>${esc(t ? t.titulo : "Tarea eliminada")}</small></div>
          <div class="tright"><span class="badge b-entregada">Entregada</span><br><small class="muted">${fechaCorta(e.fecha_entrega)}</small></div>
        </div>`;
      }).join("") || `<p class="muted" style="font-size:12.5px">Todavía no hay entregas.</p>`}
    </div>`;
}

function pintarProfeEstudiantes() {
  const filas = alumnos()
    .map((a) => ({ a, prom: promedioAlumno(a.user_id), pend: pendientesAlumno(a.user_id), materias: datos.materias.filter((m) => m.user_id === a.user_id).length }))
    .sort((x, y) => (y.prom ?? -1) - (x.prom ?? -1));

  $("#vista").innerHTML = `
    <div class="panel">
      <div class="panel-head">
        <div><strong style="font-size:13px">${filas.length} estudiantes</strong> <span class="muted" style="font-size:12px">· ordenados por promedio</span></div>
        <span class="meta muted" style="font-size:11px">Solo lectura</span>
      </div>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Estudiante</th><th>Materias</th><th>Promedio</th><th>Pendientes</th><th>Estado</th><th></th></tr></thead>
          <tbody>
            ${filas.map(({ a, prom, pend, materias }) => {
              const est = estadoAlumno(prom);
              return `<tr class="${animarEntrada ? "row-in" : ""}">
                <td><div style="display:flex;align-items:center;gap:10px;min-width:0">
                  <span class="avatar" style="width:32px;height:32px;font-size:10.5px">${esc(iniciales(a.nombre))}</span>
                  <span style="min-width:0"><b style="display:block;font-size:13px">${esc(a.nombre)}</b><small class="muted" style="font-size:10.5px">${esc(a.email || "")}</small></span>
                </div></td>
                <td>${materias}</td>
                <td><b style="font-family:Fraunces,serif;font-size:16px;color:${prom !== null && prom < 6 ? "var(--bad)" : "var(--ink)"}">${fmtNota(prom)}</b></td>
                <td>${pend}</td>
                <td><span class="badge ${est.cls}">${est.txt}</span></td>
                <td class="acciones"><button class="btn ghost" data-action="detalle" data-id="${esc(a.user_id)}" style="padding:6px 10px">${svg(ICO.ver)}<span>Ver</span></button></td>
              </tr>`;
            }).join("") || `<tr><td colspan="6"><div class="empty">No hay estudiantes todavía.</div></td></tr>`}
          </tbody>
        </table>
      </div>
    </div>`;
}

function abrirDetalleAlumno(uid) {
  const p = perfilDe(uid);
  if (!p) return;

  const d = datosDe(uid);
  const prom = promedioAlumno(uid);
  const est = estadoAlumno(prom);

  const materias = d.materias.map((m) => {
    const notas = d.examenes
      .filter((e) => e.materia_id === m.id && e.calificacion !== null && e.calificacion !== undefined)
      .map((e) => Number(e.calificacion));
    const mp = notas.length ? notas.reduce((a, b) => a + b, 0) / notas.length : null;
    return `<div class="detail-row"><span class="materia-cell"><i style="background:${esc(m.color)}"></i>${esc(m.nombre)}</span><b>${fmtNota(mp)}</b></div>`;
  }).join("");

  const tareas = d.tareas.map((t) => `
    <div class="detail-row">
      <span>${esc(t.titulo)}</span>
      <span class="badge ${t.estado === "entregada" ? "b-entregada" : "b-pendiente"}">${humano(t.estado)}</span>
    </div>`).join("");

  formActual = { tipo: "detalle", fila: null };
  $("#modal-title").textContent = p.nombre;
  $("#modal-error").hidden = true;
  $("#modal-fields").innerHTML = `
    <div class="detail">
      <div class="detail-head">
        <span class="avatar" style="width:44px;height:44px;font-size:14px">${esc(iniciales(p.nombre))}</span>
        <div style="flex:1;min-width:0"><b>${esc(p.nombre)}</b><small>${esc(p.email || "")}</small></div>
        <span class="badge ${est.cls}">${est.txt}</span>
      </div>
      <div class="detail-cols">
        <div>
          <h4>Materias y promedio</h4>
          ${materias || `<p class="muted" style="font-size:12px">Sin materias.</p>`}
        </div>
        <div>
          <h4>Tareas</h4>
          ${tareas || `<p class="muted" style="font-size:12px">Sin tareas.</p>`}
        </div>
      </div>
    </div>`;

  $("#modal-save").hidden = true;
  $("#modal-cancel").textContent = "Cerrar";
  $("#modal").hidden = false;
  document.body.classList.add("modal-open");
}

/* ---------------- modal / formularios ---------------- */
function opcionesDe(campo) {
  if (campo.fuente) {
    return (datos[campo.fuente] || []).map((x) => ({ v: x.id, t: x.nombre }));
  }
  return (campo.opciones || []).map((o) => (typeof o === "string" ? { v: o, t: humano(o) } : o));
}

function campoHTML(c, valor) {
  const id = "f_" + c.k;
  const val = valor !== undefined ? valor : (typeof c.defecto === "function" ? c.defecto() : c.defecto ?? "");
  const req = c.req ? "required" : "";
  const label = `<span>${esc(c.t)}${c.req ? " <em>*</em>" : ""}</span>`;

  if (c.tipo === "textarea") {
    return `<label class="field wide">${label}<textarea id="${id}" rows="3" ${req} maxlength="${c.max || 2000}">${esc(val)}</textarea></label>`;
  }
  if (c.tipo === "select") {
    const opts = opcionesDe(c).map((o) => `<option value="${esc(o.v)}" ${String(o.v) === String(val) ? "selected" : ""}>${esc(o.t)}</option>`).join("");
    return `<label class="field">${label}<select id="${id}" ${req}><option value="">Selecciona…</option>${opts}</select></label>`;
  }
  if (c.tipo === "color") {
    return `<label class="field">${label}<input id="${id}" type="color" value="${esc(val || "#6366f1")}" style="height:40px;padding:4px"></label>`;
  }
  const extra = c.tipo === "number"
    ? `step="${c.step || "any"}" ${c.min !== undefined ? `min="${c.min}"` : ""} ${c.maxv !== undefined ? `max="${c.maxv}"` : ""}`
    : "";
  return `<label class="field">${label}<input id="${id}" type="${c.tipo || "text"}" value="${esc(val)}" ${req} ${extra} ${c.max ? `maxlength="${c.max}"` : ""}></label>`;
}

function abrirModal(tipo, fila = null) {
  const cfg = FORMULARIOS[tipo];
  if (!cfg) return;
  formActual = { tipo, fila };

  $("#modal-title").textContent = (fila ? "Editar " : "Nuevo ") + cfg.singular;
  $("#modal-error").hidden = true;
  $("#modal-fields").innerHTML = cfg.campos.map((c) => campoHTML(c, fila ? (fila[c.k] ?? "") : undefined)).join("");
  $("#modal").hidden = false;
  document.body.classList.add("modal-open");
  const first = $("#modal-fields input, #modal-fields select, #modal-fields textarea");
  if (first) first.focus();
}

function abrirEntrega(fila) {
  formActual = { tipo: "entregar", fila };
  $("#modal-title").textContent = "Entregar tarea";
  $("#modal-error").hidden = true;
  $("#modal-fields").innerHTML = `
    <label class="field wide"><span>Tarea</span>
      <input type="text" value="${esc(fila.titulo)}" disabled>
    </label>
    <label class="field wide"><span>Comentario</span>
      <textarea id="f_comentario" rows="3" placeholder="¿Cómo la entregaste? (opcional)"></textarea>
    </label>
    <label class="field wide"><span>Enlace del archivo</span>
      <input id="f_archivo_url" type="url" placeholder="https://drive.google.com/… (opcional)">
    </label>`;
  $("#modal").hidden = false;
  document.body.classList.add("modal-open");
  $("#f_comentario").focus();
}

function cerrarModal() {
  $("#modal").hidden = true;
  document.body.classList.remove("modal-open");
  const save = $("#modal-save");
  if (save) save.hidden = false;
  const cancel = $("#modal-cancel");
  if (cancel) cancel.textContent = "Cancelar";
  formActual = null;
}

function leerFormulario(cfg) {
  const payload = {};
  for (const c of cfg.campos) {
    const el = document.getElementById("f_" + c.k);
    if (!el) continue;
    if (c.tipo === "number" || c.numerico) payload[c.k] = el.value === "" ? null : Number(el.value);
    else payload[c.k] = el.value.trim() === "" ? null : el.value.trim();
  }
  return payload;
}

async function guardarFormulario(e) {
  e.preventDefault();
  if (!formActual || formActual.tipo === "detalle") return;
  const form = e.target;
  if (!form.reportValidity()) return;
  const btn = $("#modal-save");
  $("#modal-error").hidden = true;
  btn.disabled = true;

  try {
    ultimaAccionPropia = Date.now();

    if (formActual.tipo === "entregar") {
      const tarea = formActual.fila;
      const comentario = ($("#f_comentario")?.value || "").trim() || null;
      const archivo_url = ($("#f_archivo_url")?.value || "").trim() || null;
      await insertar("entregas", { tarea_id: tarea.id, comentario, archivo_url });
      await actualizar("tareas", tarea.id, { estado: "entregada" });
      cerrarModal();
      toast("Tarea marcada como entregada", "ok");
      await cargarTodo(true);
      return;
    }

    const cfg = FORMULARIOS[formActual.tipo];
    const esEdicion = Boolean(formActual.fila);
    const payload = leerFormulario(cfg);
    if (esEdicion) await actualizar(cfg.tabla, formActual.fila.id, payload);
    else await insertar(cfg.tabla, payload);

    cerrarModal();
    toast(`${humano(cfg.singular)} ${esEdicion ? "actualizado" : "creado"}`, "ok");
    await cargarTodo(true);
  } catch (err) {
    $("#modal-error").hidden = false;
    $("#modal-error").textContent = "No se pudo guardar: " + err.message;
  } finally {
    btn.disabled = false;
  }
}

async function borrar(tipo, id) {
  const cfg = FORMULARIOS[tipo];
  const nombre = cfg ? cfg.singular : tipo;
  if (!confirm(`¿Eliminar este ${nombre}? Esta acción no se puede deshacer.`)) return;
  try {
    ultimaAccionPropia = Date.now();
    await borrarFila(tipo, id);
    toast(`${humano(nombre)} eliminado`, "ok");
    await cargarTodo(true);
  } catch (err) {
    toast("No se pudo eliminar: " + err.message, "info");
  }
}

/* ---------------- toasts ---------------- */
function toast(texto, tipo = "ok") {
  const cont = $("#toasts");
  const el = document.createElement("div");
  el.className = "toast " + tipo;
  el.textContent = texto;
  cont.appendChild(el);
  setTimeout(() => el.classList.add("out"), 2600);
  setTimeout(() => el.remove(), 3200);
}

/* ---------------- tiempo real ---------------- */
function programarRefresco(propio) {
  if (!propio) toastPendiente = true;
  clearTimeout(timerRefresco);
  timerRefresco = setTimeout(async () => {
    await cargarTodo(true);
    marcarActualizado();
    if (toastPendiente) { toast("Cambio recibido en tiempo real", "info"); toastPendiente = false; }
  }, 350);
}

function marcarActualizado() {
  const el = $("#updated");
  if (!el) return;
  el.classList.remove("flash");
  void el.offsetWidth;
  el.classList.add("flash");
  setTimeout(() => el.classList.remove("flash"), 1200);
}

function iniciarTiempoReal() {
  if (!sb || canalRT) return;
  try { if (sesion) sb.realtime.setAuth(sesion.access_token); } catch (_) {}
  canalRT = sb.channel("mi-semestre")
    .on("postgres_changes", { event: "*", schema: CFG.schema }, () => {
      programarRefresco(Date.now() - ultimaAccionPropia < 2000);
    })
    .subscribe((estado) => {
      realtimeActivo = estado === "SUBSCRIBED";
      if (estado === "CHANNEL_ERROR" || estado === "TIMED_OUT") iniciarPolling();
      pintarLive();
    });
}

function iniciarPolling() {
  if (canalPolling) return;
  canalPolling = setInterval(() => { if (!document.hidden && sesion) cargarTodo(true); }, 15000);
}

/* ---------------- autenticación ---------------- */
function mostrarErrorLogin(msg) {
  const el = $("#login-error");
  if (!el) return;
  el.textContent = msg;
  el.hidden = false;
}
function ocultarErrorLogin() { const el = $("#login-error"); if (el) el.hidden = true; }

function mostrarLogin() {
  sesion = null;
  $("#app").hidden = true;
  $("#login").hidden = false;
  document.body.classList.add("login-open");
}

function entrarApp(session) {
  sesion = session;
  $("#login").hidden = true;
  $("#app").hidden = false;
  document.body.classList.remove("login-open");

  const user = session.user || {};
  const nombre = (user.user_metadata && user.user_metadata.nombre) || (user.email || "").split("@")[0] || "Estudiante";
  $("#side-user").hidden = false;
  $("#user-name").textContent = nombre;
  $("#user-email").textContent = user.email || "";
  $("#user-avatar").textContent = iniciales(nombre);

  ocultarErrorLogin();
  cargarTodo();
  iniciarTiempoReal();
}

function salirApp() {
  if (canalRT && sb) { try { sb.removeChannel(canalRT); } catch (_) {} }
  canalRT = null;
  if (canalPolling) { clearInterval(canalPolling); canalPolling = null; }
  realtimeActivo = false;
  sesion = null;
  const u = $("#side-user"); if (u) u.hidden = true;
  mostrarLogin();
  const p = $("#login-pass"); if (p) p.value = "";
}

async function hacerLogin(e) {
  e.preventDefault();
  if (!sb) { mostrarErrorLogin("El módulo de acceso aún no está listo. Recarga la página."); return; }
  const email = $("#login-email").value.trim();
  const pass = $("#login-pass").value;
  const btn = $("#login-btn");
  ocultarErrorLogin();
  if (!email || !pass) { mostrarErrorLogin("Escribe tu correo y tu contraseña."); return; }

  btn.disabled = true; btn.textContent = "Entrando…";
  try {
    const { data, error } = await sb.auth.signInWithPassword({ email, password: pass });
    if (error) {
      mostrarErrorLogin(/invalid/i.test(error.message) ? "Correo o contraseña incorrectos." : error.message);
      return;
    }
    entrarApp(data.session);
  } catch (err) {
    mostrarErrorLogin("No se pudo iniciar sesión: " + err.message);
  } finally {
    btn.disabled = false; btn.textContent = "Entrar";
  }
}

async function hacerLogout() {
  try { if (sb) await sb.auth.signOut(); } catch (_) {}
  salirApp();
}

async function arrancarAuth() {
  try {
    const mod = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");
    sb = mod.createClient(CFG.url, CFG.key, {
      db: { schema: CFG.schema },
      auth: { persistSession: true, autoRefreshToken: true }
    });
  } catch (e) {
    mostrarLogin();
    mostrarErrorLogin("No se pudo cargar el módulo de acceso. Revisa tu conexión y recarga.");
    return;
  }

  const art = $("#login-art");
  if (art) art.innerHTML = arteLogin();

  sb.auth.onAuthStateChange((evento, session) => {
    if (evento === "SIGNED_OUT") { salirApp(); return; }
    if (session) sesion = session;
    if (evento === "TOKEN_REFRESHED" && session) {
      try { sb.realtime.setAuth(session.access_token); } catch (_) {}
    }
  });

  const { data } = await sb.auth.getSession();
  if (data.session) entrarApp(data.session);
  else mostrarLogin();
}

function arteLogin() {
  return `
    <svg viewBox="0 0 320 240" fill="none">
      <rect x="72" y="58" width="158" height="132" rx="16" fill="#fffaf3" stroke="#e6cdbb" stroke-width="2"/>
      <path d="M72 96h158" stroke="#e6cdbb" stroke-width="2"/>
      <path d="M106 96v94" stroke="#eddbcd" stroke-width="2"/>
      <path d="M126 128h84M126 150h68M126 172h76" stroke="#e9d6c7" stroke-width="3" stroke-linecap="round"/>
      <rect x="84" y="70" width="10" height="10" rx="3" fill="#f97362"/>
      <g transform="rotate(32 70 208)">
        <rect x="26" y="196" width="122" height="16" rx="8" fill="#8b5cf6"/>
        <path d="M148 196l20 8-20 8z" fill="#e5d4ff"/>
        <rect x="26" y="196" width="16" height="16" rx="6" fill="#f97362"/>
      </g>
      <path d="M252 54l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z" fill="#a3e635" opacity=".8"/>
      <circle cx="256" cy="158" r="19" stroke="#f59e0b" stroke-width="2"/>
      <path d="M247 158h18M256 149v18" stroke="#f59e0b" stroke-width="2" stroke-linecap="round"/>
    </svg>`;
}

/* ---------------- navegación / eventos ---------------- */
function ir(nombre) {
  pestaña = nombre;
  if (location.hash.slice(1) !== nombre) history.replaceState(null, "", "#" + nombre);
  animarEntrada = true;
  pintar();
  animarEntrada = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.addEventListener("DOMContentLoaded", () => {
  const inicial = location.hash.slice(1);
  if (SECCIONES[inicial] || SECCIONES_PROFE[inicial]) pestaña = inicial;

  $("#nav").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-tab]");
    if (btn) ir(btn.dataset.tab);
  });

  $("#vista").addEventListener("click", (e) => {
    const tabLink = e.target.closest("[data-tab-link]");
    if (tabLink) { ir(tabLink.dataset.tabLink); return; }

    const chip = e.target.closest("[data-filtro]");
    if (chip) { filtroTareas = chip.dataset.filtro; pintar(); return; }

    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const { action, tipo, id } = btn.dataset;

    if (action === "detalle") { abrirDetalleAlumno(id); return; }
    if (action === "nuevo") { abrirModal(tipo, null); return; }
    if (action === "editar") {
      const fila = (datos[tipo] || []).find((r) => r.id === id);
      if (fila) abrirModal(tipo, fila);
      return;
    }
    if (action === "entregar") {
      const fila = (datos.tareas || []).find((r) => r.id === id);
      if (fila) abrirEntrega(fila);
      return;
    }
    if (action === "borrar") { borrar(tipo, id); return; }
  });

  $("#refrescar").addEventListener("click", () => cargarTodo(true));
  $("#login-form").addEventListener("submit", hacerLogin);
  $("#toggle-pass").addEventListener("click", () => {
    const inp = $("#login-pass");
    const ver = inp.type === "password";
    inp.type = ver ? "text" : "password";
    $("#toggle-pass").textContent = ver ? "Ocultar" : "Ver";
  });
  $("#logout").addEventListener("click", hacerLogout);

  $("#modal-close").addEventListener("click", cerrarModal);
  $("#modal-cancel").addEventListener("click", cerrarModal);
  $("#modal").addEventListener("click", (e) => { if (e.target.id === "modal") cerrarModal(); });
  $("#modal-form").addEventListener("submit", guardarFormulario);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#modal").hidden) cerrarModal(); });

  window.addEventListener("hashchange", () => {
    const h = location.hash.slice(1);
    if (secs()[h] && h !== pestaña) { pestaña = h; pintar(); }
  });

  mostrarLogin();
  arrancarAuth();
});
