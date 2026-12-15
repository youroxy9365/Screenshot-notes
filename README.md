# Screenshot Notes

Простое приложение для хранения скриншотов с описаниями, тегами и напоминаниями.

Стек: **Next.js 15 + Supabase + Tailwind**

## Что умеет

- Регистрация / вход по email
- Загрузка скриншотов (drag-and-drop)
- Описание, заголовок, теги
- Дата и время напоминания
- Поиск по тексту и тегам
- Редактирование и удаление

## Быстрый старт

### 1. Создай проект в Supabase

1. Зайди на [supabase.com](https://supabase.com) и создай бесплатный проект.
2. После создания открой **Project Settings → API**.
3. Скопируй:
   - `Project URL`
   - `anon public` ключ

### 2. Создай таблицу и хранилище

В Supabase открой **SQL Editor** и выполни этот код:

```sql
-- Таблица заметок
create table notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  title text,
  description text,
  image_url text,
  tags text[],
  reminder_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Индекс для быстрого поиска по пользователю
create index notes_user_id_idx on notes(user_id);

-- RLS (Row Level Security)
alter table notes enable row level security;

create policy "Users can view own notes"
  on notes for select
  using (auth.uid() = user_id);

create policy "Users can insert own notes"
  on notes for insert
  with check (auth.uid() = user_id);

create policy "Users can update own notes"
  on notes for update
  using (auth.uid() = user_id);

create policy "Users can delete own notes"
  on notes for delete
  using (auth.uid() = user_id);

-- Storage bucket для скриншотов
insert into storage.buckets (id, name, public)
values ('screenshots', 'screenshots', true);

-- Политики для storage
create policy "Anyone can view screenshots"
  on storage.objects for select
  using (bucket_id = 'screenshots');

create policy "Users can upload own screenshots"
  on storage.objects for insert
  with check (
    bucket_id = 'screenshots'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can update own screenshots"
  on storage.objects for update
  using (
    bucket_id = 'screenshots'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can delete own screenshots"
  on storage.objects for delete
  using (
    bucket_id = 'screenshots'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
```

### 3. Настрой проект локально

```bash
# Перейди в папку проекта
cd screenshot-notes

# Установи зависимости
npm install

# Создай файл с ключами
cp .env.example .env.local
```

Открой `.env.local` и вставь свои значения:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
```

### 4. Запусти

```bash
npm run dev
```

Открой [http://localhost:3000](http://localhost:3000)

### 5. Деплой (опционально)

Самый простой способ — **Vercel**:

1. Запушь проект на GitHub
2. Зайди на [vercel.com](https://vercel.com) → New Project → Import
3. Добавь те же переменные окружения (`NEXT_PUBLIC_SUPABASE_URL` и `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
4. Deploy

## Структура проекта

```
src/
  app/
    layout.tsx      # Корневой layout
    page.tsx        # Главная страница (всё приложение)
    globals.css
  components/
    NoteCard.tsx    # Карточка записи
    NoteForm.tsx    # Форма добавления/редактирования
  lib/
    supabase/
      client.ts     # Клиент для браузера
      server.ts     # Клиент для сервера
    types.ts        # Типы
```

## Что можно доработать позже

- Email-напоминания (через Supabase Edge Functions + Resend)
- Браузерные push-уведомления
- Тёмная тема
- Экспорт в PDF / Markdown
- Папки / коллекции

Если что-то не заработает — просто напиши, в чём ошибка.
