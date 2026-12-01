-- =============================================================
-- Roles: alumnos y profesor
--   * perfiles (rol alumno/profesor)
--   * el profesor puede LEER los datos de todos los alumnos
--   * cada alumno sigue viendo y editando solo lo suyo
--   * datos de ejemplo con contexto Bolivia / INFOCAL
-- =============================================================

create table if not exists academico.perfiles (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  nombre     text not null,
  email      text,
  rol        text not null default 'alumno',
  creado_en  timestamptz not null default now(),
  constraint perfiles_rol_valido check (rol in ('alumno', 'profesor'))
);
comment on table academico.perfiles is 'Nombre y rol de cada usuario del gestor académico';

-- ¿El usuario actual es profesor?
create or replace function academico.es_profesor()
returns boolean
language sql
stable
security definer
set search_path = academico, pg_temp
as $$
  select exists (
    select 1 from academico.perfiles
    where user_id = auth.uid() and rol = 'profesor'
  );
$$;

-- RLS de perfiles ------------------------------------------------
alter table academico.perfiles enable row level security;

drop policy if exists "perfil propio" on academico.perfiles;
create policy "perfil propio" on academico.perfiles
  for select to authenticated
  using (user_id = auth.uid() or academico.es_profesor());

revoke insert, update, delete on academico.perfiles from authenticated;
grant select on academico.perfiles to authenticated;
grant all on academico.perfiles to service_role;

-- RLS de datos: lectura propia o de profesor ---------------------
do $$
declare t text;
begin
  foreach t in array array['materias','tareas','entregas','examenes','horario'] loop
    execute format('drop policy if exists "solo el dueno" on academico.%I', t);

    execute format('drop policy if exists "lectura" on academico.%I', t);
    execute format(
      'create policy "lectura" on academico.%I for select to authenticated
         using (user_id = auth.uid() or academico.es_profesor())', t
    );

    execute format('drop policy if exists "alta" on academico.%I', t);
    execute format(
      'create policy "alta" on academico.%I for insert to authenticated
         with check (user_id = auth.uid())', t
    );

    execute format('drop policy if exists "edicion" on academico.%I', t);
    execute format(
      'create policy "edicion" on academico.%I for update to authenticated
         using (user_id = auth.uid()) with check (user_id = auth.uid())', t
    );

    execute format('drop policy if exists "borrado" on academico.%I', t);
    execute format(
      'create policy "borrado" on academico.%I for delete to authenticated
         using (user_id = auth.uid())', t
    );
  end loop;
end $$;

-- Realtime también para perfiles
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin
      alter publication supabase_realtime add table academico.perfiles;
    exception when duplicate_object then null;
    end;
  end if;
end $$;

-- =============================================================
-- Datos de ejemplo (Bolivia · INFOCAL)
-- =============================================================
do $$
declare
  u record;
  r record;
  uid uuid;
  mid uuid;
begin
  -- perfiles ---------------------------------------------------
  insert into academico.perfiles (user_id, nombre, email, rol)
  select us.id, v.nombre, v.email, v.rol
  from (values
    ('robert@misemestre.app',  'Robert Waldome',          'alumno'),
    ('ana@misemestre.app',     'Ana Quispe',              'alumno'),
    ('luis@misemestre.app',    'Luis Mamani',             'alumno'),
    ('carla@misemestre.app',   'Carla Rojas',             'alumno'),
    ('diego@misemestre.app',   'Diego Vargas',            'alumno'),
    ('sofia@misemestre.app',   'Sofía Condori',           'alumno'),
    ('profesor@misemestre.app','Prof. Marisol Quinteros', 'profesor')
  ) as v(email, nombre, rol)
  join auth.users us on us.email = v.email
  on conflict (user_id) do update
    set nombre = excluded.nombre, email = excluded.email, rol = excluded.rol;

  -- materias y examen por cada alumno ---------------------------
  for u in
    select us.id, us.email
    from auth.users us
    join academico.perfiles p on p.user_id = us.id
    where p.rol = 'alumno'
  loop
    insert into academico.materias (user_id, nombre, profesor, salon, color, creditos)
    select u.id, v.nombre, v.profesor, v.salon, v.color, v.creditos
    from (values
      ('Programación I',                  'Prof. Salas',  'Lab-2', '#6366f1', 6),
      ('Matemática para la Informática',  'Prof. Ruiz',   'A-12',  '#f59e0b', 6),
      ('Física',                          'Prof. Medina', 'Lab-1', '#0ea5e9', 6),
      ('Inglés Técnico',                  'Profa. Clark', 'C-01',  '#ec4899', 4)
    ) as v(nombre, profesor, salon, color, creditos)
    on conflict (user_id, nombre) do nothing;

    for r in
      select * from (values
        ('robert@misemestre.app', 'Programación I',                  9.1),
        ('robert@misemestre.app', 'Matemática para la Informática',  8.4),
        ('robert@misemestre.app', 'Física',                          8.8),
        ('robert@misemestre.app', 'Inglés Técnico',                  8.0),
        ('ana@misemestre.app',    'Programación I',                  9.6),
        ('ana@misemestre.app',    'Matemática para la Informática',  9.2),
        ('ana@misemestre.app',    'Física',                          9.4),
        ('ana@misemestre.app',    'Inglés Técnico',                  9.0),
        ('luis@misemestre.app',   'Programación I',                  7.0),
        ('luis@misemestre.app',   'Matemática para la Informática',  6.4),
        ('luis@misemestre.app',   'Física',                          7.6),
        ('luis@misemestre.app',   'Inglés Técnico',                  6.8),
        ('carla@misemestre.app',  'Programación I',                  4.6),
        ('carla@misemestre.app',  'Matemática para la Informática',  5.0),
        ('carla@misemestre.app',  'Física',                          5.4),
        ('carla@misemestre.app',  'Inglés Técnico',                  4.2),
        ('diego@misemestre.app',  'Programación I',                  5.8),
        ('diego@misemestre.app',  'Matemática para la Informática',  5.2),
        ('diego@misemestre.app',  'Física',                          6.2),
        ('diego@misemestre.app',  'Inglés Técnico',                  5.4),
        ('sofia@misemestre.app',  'Programación I',                  9.8),
        ('sofia@misemestre.app',  'Matemática para la Informática',  9.7),
        ('sofia@misemestre.app',  'Física',                          9.9),
        ('sofia@misemestre.app',  'Inglés Técnico',                  9.5)
      ) as t(email, materia, nota)
      where t.email = u.email
    loop
      select id into mid from academico.materias where user_id = u.id and nombre = r.materia;

      if mid is not null and not exists (
        select 1 from academico.examenes e
        where e.user_id = u.id and e.materia_id = mid and e.titulo = 'Parcial 1'
      ) then
        insert into academico.examenes (user_id, materia_id, titulo, fecha, calificacion, temas)
        values (u.id, mid, 'Parcial 1', current_date - 15, r.nota, 'Unidades 1 y 2');
      end if;
    end loop;

    -- tareas
    insert into academico.tareas (user_id, materia_id, titulo, tipo, prioridad, fecha_entrega, estado)
    select u.id, m.id, v.titulo, v.tipo, v.prioridad, current_date + v.dias, v.estado
    from (values
      ('Programación I',                 'Práctica 7: arreglos',              'practica', 'media', -5, 'entregada'),
      ('Matemática para la Informática', 'Problemas 5.1 a 5.4',               'practica', 'alta',   2, 'pendiente'),
      ('Física',                         'Informe de laboratorio: péndulo',   'tarea',    'media',  3, 'pendiente'),
      ('Inglés Técnico',                 'Unit 4 workbook',                   'tarea',    'baja',   4, 'pendiente')
    ) as v(materia, titulo, tipo, prioridad, dias, estado)
    join academico.materias m on m.user_id = u.id and m.nombre = v.materia
    where not exists (
      select 1 from academico.tareas t where t.user_id = u.id and t.titulo = v.titulo
    );

    insert into academico.entregas (user_id, tarea_id, fecha_entrega, comentario)
    select u.id, t.id, now() - interval '4 days', 'Entregado en clase.'
    from academico.tareas t
    where t.user_id = u.id and t.titulo = 'Práctica 7: arreglos'
    on conflict (user_id, tarea_id) do nothing;
  end loop;

  -- horario de Robert ------------------------------------------
  select id into uid from auth.users where email = 'robert@misemestre.app';
  if uid is not null then
    insert into academico.horario (user_id, materia_id, dia, inicio, fin, salon)
    select uid, m.id, v.dia, v.inicio::time, v.fin::time, v.salon
    from (values
      ('Programación I',                 1::smallint, '07:00', '09:00', 'Lab-2'),
      ('Matemática para la Informática', 1::smallint, '09:00', '10:30', 'A-12'),
      ('Física',                         2::smallint, '07:00', '09:00', 'Lab-1'),
      ('Inglés Técnico',                 2::smallint, '09:00', '10:30', 'C-01'),
      ('Programación I',                 3::smallint, '07:00', '09:00', 'Lab-2'),
      ('Matemática para la Informática', 4::smallint, '08:30', '10:00', 'A-12'),
      ('Física',                         4::smallint, '10:00', '12:00', 'Lab-1'),
      ('Inglés Técnico',                 5::smallint, '07:00', '08:30', 'C-01')
    ) as v(materia, dia, inicio, fin, salon)
    join academico.materias m on m.user_id = uid and m.nombre = v.materia
    where not exists (
      select 1 from academico.horario h
      where h.user_id = uid and h.dia = v.dia and h.inicio = v.inicio::time
    );
  end if;
end $$;
