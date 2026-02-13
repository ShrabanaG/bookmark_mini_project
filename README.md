# 📌 Bookmark Manager

A modern, full-stack bookmark management application built with **Next.js, Supabase, and Tailwind CSS**.

Users can securely log in using **Google OAuth**, create private bookmarks, edit or delete them, and view weekly bookmark activity in a chart — all without page refresh.

---

## 🚀 Live Features

- 🔐 Google OAuth Authentication (Supabase)
- ➕ Add bookmarks (Title + URL)
- ✏️ Edit existing bookmarks
- 🗑 Delete bookmarks
- 🔒 Private bookmarks per user (Row Level Security)
- 📊 Weekly activity chart
- ⚡ Instant UI updates without page refresh
- 🎨 Modern UI (Tailwind + Lucide Icons)
- 💎 Glassmorphic login design

---

## 🛠 Tech Stack

| Technology               | Purpose                              |
| ------------------------ | ------------------------------------ |
| **Next.js (App Router)** | Frontend Framework                   |
| **Supabase**             | Authentication + Database + Realtime |
| **Tailwind CSS**         | Styling                              |
| **Lucide React**         | Icons                                |
| **Recharts**             | Weekly Activity Chart                |

---

## 🧠 Architecture Overview

### Authentication Flow

1. User clicks **Continue with Google**
2. Supabase handles OAuth
3. Session is created and stored securely
4. User is redirected to Dashboard

### Data Flow

- Bookmarks are stored in a Supabase PostgreSQL table
- Each bookmark is linked to a user via `user_id`
- Row Level Security ensures users can only access their own bookmarks
- UI updates instantly after create/delete/edit

---

## 🔐 Database Schema

```sql
create table bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade,
  title text,
  url text,
  created_at timestamp default now()
);
```
