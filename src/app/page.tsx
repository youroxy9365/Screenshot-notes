"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { Note } from "@/lib/types";
import NoteCard from "@/components/NoteCard";
import NoteForm from "@/components/NoteForm";
import { Plus, Search, LogOut, Loader2 } from "lucide-react";
import { v4 as uuidv4 } from "uuid";

export default function HomePage() {
  const supabase = createClient();
  const [user, setUser] = useState<any>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [search, setSearch] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);

  const loadNotes = useCallback(async () => {
    const { data, error } = await supabase
      .from("notes")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      setNotes(data);
    }
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      if (data.user) {
        loadNotes();
      } else {
        setLoading(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        loadNotes();
      } else {
        setNotes([]);
      }
    });

    return () => subscription.unsubscribe();
  }, [supabase, loadNotes]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError("");

    if (isSignUp) {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) setAuthError(error.message);
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) setAuthError(error.message);
    }
    setAuthLoading(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const handleSubmit = async (data: {
    title: string;
    description: string;
    tags: string[];
    reminder_at: string | null;
    imageFile?: File | null;
  }) => {
    if (!user) return;
    setSaving(true);

    let imageUrl = editingNote?.image_url || null;

    if (data.imageFile) {
      const ext = data.imageFile.name.split(".").pop();
      const path = `${user.id}/${uuidv4()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("screenshots")
        .upload(path, data.imageFile, { upsert: true });

      if (uploadError) {
        alert("Ошибка загрузки картинки: " + uploadError.message);
        setSaving(false);
        return;
      }

      const { data: urlData } = supabase.storage
        .from("screenshots")
        .getPublicUrl(path);

      imageUrl = urlData.publicUrl;
    }

    if (editingNote) {
      const { error } = await supabase
        .from("notes")
        .update({
          title: data.title || null,
          description: data.description || null,
          tags: data.tags.length ? data.tags : null,
          reminder_at: data.reminder_at,
          image_url: imageUrl,
          updated_at: new Date().toISOString(),
        })
        .eq("id", editingNote.id);

      if (error) alert(error.message);
    } else {
      const { error } = await supabase.from("notes").insert({
        user_id: user.id,
        title: data.title || null,
        description: data.description || null,
        tags: data.tags.length ? data.tags : null,
        reminder_at: data.reminder_at,
        image_url: imageUrl,
      });

      if (error) alert(error.message);
    }

    setSaving(false);
    setShowForm(false);
    setEditingNote(null);
    loadNotes();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Удалить эту запись?")) return;
    await supabase.from("notes").delete().eq("id", id);
    loadNotes();
  };

  const filteredNotes = notes.filter((n) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      n.title?.toLowerCase().includes(q) ||
      n.description?.toLowerCase().includes(q) ||
      n.tags?.some((t) => t.toLowerCase().includes(q))
    );
  });

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-md">
          <h1 className="text-2xl font-bold text-center mb-2">
            Screenshot Notes
          </h1>
          <p className="text-gray-500 text-center mb-6 text-sm">
            Храни скриншоты, описания и напоминания
          </p>

          <form onSubmit={handleAuth} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Пароль
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            {authError && (
              <p className="text-red-600 text-sm">{authError}</p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 font-medium"
            >
              {authLoading
                ? "..."
                : isSignUp
                ? "Зарегистрироваться"
                : "Войти"}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-4">
            {isSignUp ? "Уже есть аккаунт?" : "Нет аккаунта?"}{" "}
            <button
              onClick={() => setIsSignUp(!isSignUp)}
              className="text-blue-600 hover:underline"
            >
              {isSignUp ? "Войти" : "Зарегистрироваться"}
            </button>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <h1 className="text-xl font-bold text-gray-900">Screenshot Notes</h1>

          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Поиск..."
                className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setEditingNote(null);
                setShowForm(true);
              }}
              className="flex items-center gap-1.5 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Добавить</span>
            </button>
            <button
              onClick={handleLogout}
              className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg"
              title="Выйти"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        ) : filteredNotes.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <p className="text-lg mb-2">
              {search ? "Ничего не найдено" : "Пока пусто"}
            </p>
            <p className="text-sm">
              {search
                ? "Попробуй другой запрос"
                : "Добавь первый скриншот с описанием"}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredNotes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                onEdit={(n) => {
                  setEditingNote(n);
                  setShowForm(true);
                }}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </main>

      {showForm && (
        <NoteForm
          note={editingNote}
          onSubmit={handleSubmit}
          onClose={() => {
            setShowForm(false);
            setEditingNote(null);
          }}
          loading={saving}
        />
      )}
    </div>
  );
}
