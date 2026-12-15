"use client";

import { Note } from "@/lib/types";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { Bell, Pencil, Trash2, Tag } from "lucide-react";

type Props = {
  note: Note;
  onEdit: (note: Note) => void;
  onDelete: (id: string) => void;
};

export default function NoteCard({ note, onEdit, onDelete }: Props) {
  const isOverdue =
    note.reminder_at && new Date(note.reminder_at) < new Date();

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
      {note.image_url && (
        <div className="aspect-video bg-gray-100 relative">
          <img
            src={note.image_url}
            alt={note.title || "Скриншот"}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div className="p-4 space-y-3">
        {note.title && (
          <h3 className="font-semibold text-gray-900 text-lg leading-tight">
            {note.title}
          </h3>
        )}

        {note.description && (
          <p className="text-gray-600 text-sm whitespace-pre-wrap line-clamp-4">
            {note.description}
          </p>
        )}

        {note.tags && note.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {note.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs"
              >
                <Tag className="w-3 h-3" />
                {tag}
              </span>
            ))}
          </div>
        )}

        {note.reminder_at && (
          <div
            className={`flex items-center gap-1.5 text-sm ${
              isOverdue ? "text-red-600" : "text-amber-600"
            }`}
          >
            <Bell className="w-4 h-4" />
            <span>
              {format(new Date(note.reminder_at), "d MMM yyyy, HH:mm", {
                locale: ru,
              })}
              {isOverdue && " · просрочено"}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between pt-2 border-t border-gray-100">
          <span className="text-xs text-gray-400">
            {format(new Date(note.created_at), "d MMM yyyy", { locale: ru })}
          </span>

          <div className="flex gap-1">
            <button
              onClick={() => onEdit(note)}
              className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-800 transition"
              title="Редактировать"
            >
              <Pencil className="w-4 h-4" />
            </button>
            <button
              onClick={() => onDelete(note.id)}
              className="p-1.5 rounded-lg text-gray-500 hover:bg-red-50 hover:text-red-600 transition"
              title="Удалить"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
