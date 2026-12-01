-- =============================================================
-- Proyecto "Mi Semestre" · schema academico
-- Datos privados por usuario: cada fila lleva user_id = auth.uid()
-- =============================================================

create schema if not exists academico;
comment on schema academico is 'Gestor académico personal: materias, tareas, entregas, exámenes y horario';

-- 1. MATERIAS --------------------------------------------------
create table if not exists academico.materias (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nombre      text not null,
  profesor    text,
  salon       text,
  color       text not null default '#6366f1',
  creditos    smallint,
  creado_en   timestamptz not null default now(),
  constraint materias_nombre_valido check (char_length(btrim(nombre)) between 2 and 80),
  constraint materias_creditos_validos check (creditos is null or creditos between 0 and 30),
  constraint materias_unica_por_usuario unique (user_id, nombre)
);

-- 2. TAREAS ----------------------------------------------------
create table if not exists academico.tareas (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references auth.users(id) on delete cascade,
  materia_id     uuid references academico.materias(id) on delete cascade,
  titulo         text not null,
  descripcion    text,
  tipo           text not null default 'tarea',
  prioridad      text not null default 'media',
  fecha_entrega  date not null,
  estado         text not null default 'pendiente',
  creado_en      timestamptz not null default now(),
  constraint tareas_titulo_valido check (char_length(btrim(titulo)) between 2 and 160),
  constraint tareas_tipo_valido check (tipo in ('tarea','proyecto','lectura','practica')),
  constraint tareas_prioridad_valida check (prioridad in ('baja','media','alta')),
  constraint tareas_estado_valido check (estado in ('pendiente','entregada'))
);

-- 3. ENTREGAS (lo que ya entregaste) ---------------------------
create table if not exists academico.entregas (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users(id) on delete cascade,
  tarea_id      uuid not null references academico.tareas(id) on delete cascade,
  fecha_entrega timestamptz not null default now(),
  comentario    text,
  archivo_url   text,
  creado_en     timestamptz not null default now(),
  constraint entregas_una_por_tarea unique (user_id, tarea_id)
);

-- 4. EXAMENES --------------------------------------------------
create table if not exists academico.examenes (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users(id) on delete cascade,
  materia_id    uuid references academico.materias(id) on delete cascade,
  titulo        text not null,
  fecha         date not null,
  calificacion  numeric(4,1),
  temas         text,
  creado_en     timestamptz not null default now(),
  constraint examenes_titulo_valido check (char_length(btrim(titulo)) between 2 and 120),
  constraint examenes_calificacion_valida check (calificacion is null or calificacion between 0 and 10)
);

-- 5. HORARIO ---------------------------------------------------
create table if not exists academico.horario (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  materia_id  uuid references academico.materias(id) on delete cascade,
  dia         smallint not null,
  inicio      time not null,
  fin         time not null,
  salon       text,
  constraint horario_dia_valido check (dia between 1 and 7),
  constraint horario_horas_coherentes check (fin > inicio)
);

-- INDICES ------------------------------------------------------
create index if not exists idx_ac_materias_user  on academico.materias(user_id);
create index if not exists idx_ac_tareas_user    on academico.tareas(user_id);
create index if not exists idx_ac_tareas_fecha   on academico.tareas(fecha_entrega);
create index if not exists idx_ac_tareas_materia on academico.tareas(materia_id);
create index if not exists idx_ac_entregas_user  on academico.entregas(user_id);
create index if not exists idx_ac_examenes_user  on academico.examenes(user_id);
create index if not exists idx_ac_horario_user   on academico.horario(user_id);

-- RLS: solo el dueño de cada fila ---------------------------------
do $$
declare t text;
begin
  foreach t in array array['materias','tareas','entregas','examenes','horario'] loop
    execute format('alter table academico.%I enable row level security', t);

    execute format('drop policy if exists "solo el dueno" on academico.%I', t);
    execute format(
      'create policy "solo el dueno" on academico.%I for all to authenticated
         using (user_id = auth.uid()) with check (user_id = auth.uid())', t
    );
  end loop;
end $$;

-- PERMISOS -----------------------------------------------------
revoke all on all tables in schema academico from anon;
revoke usage on schema academico from anon;

grant usage on schema academico to authenticated, service_role;
grant select, insert, update, delete on all tables in schema academico to authenticated;
grant all on all tables in schema academico to service_role;

-- REALTIME -----------------------------------------------------
do $$
declare t text;
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    foreach t in array array['materias','tareas','entregas','examenes','horario'] loop
      begin
        execute format('alter publication supabase_realtime add table academico.%I', t);
      exception when duplicate_object then null;
      end;
    end loop;
  end if;
end $$;

-- =============================================================
-- DATOS DE EJEMPLO para alumno@misemestre.app
-- =============================================================
do $$
declare
  uid uuid;
  m_mate uuid;
  m_hist uuid;
  m_prog uuid;
  m_fis  uuid;
  m_ing  uuid;
  t1 uuid;
  t2 uuid;
begin
  select id into uid from auth.users where email = 'alumno@misemestre.app';
  if uid is null then return; end if;

  -- materias
  insert into academico.materias (user_id, nombre, profesor, salon, color, creditos) values
    (uid, 'Matemáticas',   'Prof. Ruiz',    'A-12',  '#6366f1', 8),
    (uid, 'Historia',      'Profa. Gómez',  'B-03',  '#f59e0b', 6),
    (uid, 'Programación',  'Prof. Salas',   'Lab-2', '#10b981', 8),
    (uid, 'Física',        'Prof. Medina',  'Lab-1', '#0ea5e9', 8),
    (uid, 'Inglés',        'Profa. Clark',  'C-01',  '#ec4899', 4)
  on conflict (user_id, nombre) do nothing;

  select id into m_mate from academico.materias where user_id = uid and nombre = 'Matemáticas';
  select id into m_hist from academico.materias where user_id = uid and nombre = 'Historia';
  select id into m_prog from academico.materias where user_id = uid and nombre = 'Programación';
  select id into m_fis  from academico.materias where user_id = uid and nombre = 'Física';
  select id into m_ing  from academico.materias where user_id = uid and nombre = 'Inglés';

  -- tareas
  insert into academico.tareas (user_id, materia_id, titulo, descripcion, tipo, prioridad, fecha_entrega, estado)
  select uid, v.materia_id, v.titulo, v.descripcion, v.tipo, v.prioridad, v.fecha_entrega::date, v.estado
  from (values
    (m_mate, 'Problemas 5.1 a 5.4',            'Derivadas: regla de la cadena', 'practica', 'alta',  '2026-12-02', 'pendiente'),
    (m_hist, 'Ensayo: Revolución Mexicana',    'Dos cuartillas con bibliografía', 'tarea',   'alta',  '2026-12-03', 'pendiente'),
    (m_fis,  'Reporte de laboratorio: péndulo','Incluir tabla de mediciones',    'tarea',    'media', '2026-12-04', 'pendiente'),
    (m_ing,  'Unit 4 workbook',                 'Ejercicios 1 a 12',             'tarea',    'media', '2026-12-05', 'pendiente'),
    (m_prog, 'Proyecto: app de tareas',         'Entrega con repositorio y README','proyecto','alta',  '2026-12-10', 'pendiente'),
    (m_fis,  'Guía de ejercicios cap. 6',       'Movimiento armónico simple',    'practica', 'baja',  '2026-12-11', 'pendiente'),
    (m_prog, 'Práctica 7: arreglos',            'Ejercicios en clase',           'practica', 'media', '2026-11-27', 'entregada'),
    (m_hist, 'Resumen lectura 3',               'Capítulo 4 del libro de texto', 'lectura',  'baja',  '2026-11-25', 'entregada')
  ) as v(materia_id, titulo, descripcion, tipo, prioridad, fecha_entrega, estado)
  where not exists (
    select 1 from academico.tareas t where t.user_id = uid and t.titulo = v.titulo
  );

  select id into t1 from academico.tareas where user_id = uid and titulo = 'Práctica 7: arreglos';
  select id into t2 from academico.tareas where user_id = uid and titulo = 'Resumen lectura 3';

  -- entregas
  insert into academico.entregas (user_id, tarea_id, fecha_entrega, comentario)
  select uid, v.tarea_id, v.fecha::timestamptz, v.comentario
  from (values
    (t1, '2026-11-27 21:40:00+00', 'Subí el archivo al drive del grupo.'),
    (t2, '2026-11-25 18:10:00+00', 'Entrega en físico en clase.')
  ) as v(tarea_id, fecha, comentario)
  where t1 is not null and t2 is not null
  on conflict (user_id, tarea_id) do nothing;

  -- exámenes
  insert into academico.examenes (user_id, materia_id, titulo, fecha, calificacion, temas)
  select uid, v.materia_id, v.titulo, v.fecha::date, v.calificacion, v.temas
  from (values
    (m_hist, 'Parcial 2',      '2026-11-20', 8.5::numeric, 'Revolución y Porfiriato'),
    (m_fis,  'Parcial 2',      '2026-11-15', 9.0::numeric, 'Dinámica y energía'),
    (m_mate, 'Parcial 3',      '2026-12-08', null::numeric, 'Derivadas e integrales'),
    (m_ing,  'Oral exam',      '2026-12-09', null::numeric, 'Unit 4 speaking'),
    (m_prog, 'Examen final',   '2026-12-12', null::numeric, 'Estructuras de datos')
  ) as v(materia_id, titulo, fecha, calificacion, temas)
  where not exists (
    select 1 from academico.examenes e where e.user_id = uid and e.titulo = v.titulo and e.fecha = v.fecha::date
  );

  -- horario
  insert into academico.horario (user_id, materia_id, dia, inicio, fin, salon)
  select uid, v.materia_id, v.dia, v.inicio::time, v.fin::time, v.salon
  from (values
    (m_mate, 1::smallint, '07:00', '08:30', 'A-12'),
    (m_hist, 1::smallint, '08:30', '10:00', 'B-03'),
    (m_prog, 2::smallint, '07:00', '09:00', 'Lab-2'),
    (m_ing,  2::smallint, '09:00', '10:30', 'C-01'),
    (m_fis,  3::smallint, '07:00', '09:00', 'Lab-1'),
    (m_mate, 3::smallint, '09:00', '10:30', 'A-12'),
    (m_hist, 4::smallint, '08:30', '10:00', 'B-03'),
    (m_prog, 4::smallint, '10:00', '12:00', 'Lab-2'),
    (m_ing,  5::smallint, '07:00', '08:30', 'C-01'),
    (m_fis,  5::smallint, '08:30', '10:00', 'Lab-1')
  ) as v(materia_id, dia, inicio, fin, salon)
  where not exists (
    select 1 from academico.horario h
    where h.user_id = uid and h.dia = v.dia and h.inicio = v.inicio::time
  );
end $$;
