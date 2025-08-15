"use client";

import { Trash } from "lucide-react";

interface NoteCardProps {
  note: {
    id: string;
    title: string;
    content: string;
    visibility?: "PUBLIC" | "PRIVATE";
    ownerName?: string;
    createdAt: Date;
  };
  currentUser?: string;
  onDelete?: (id: string) => void;
  onEdit?: () => void;
}

export default function NoteCard({ note, currentUser, onDelete, onEdit }: NoteCardProps) {
  const { id, title, content, visibility, ownerName, createdAt } = note;
  const isShared = currentUser && ownerName !== currentUser
  const formattedDate = createdAt
    ? new Date(createdAt).toLocaleString("en-ID", {
        day: "2-digit",
        month: "2-digit",
        year: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  return (
    <div
      className="bg-white dark:bg-gray-800 py-2 px-4 rounded-lg shadow mb-2 relative cursor-pointer hover:shadow-md transition-shadow"
      onClick={onEdit}
    >
      <h2 className="font-semibold text-gray-900 dark:text-gray-100 max-w-[280px] truncate">
        {title}
      </h2>
      <p className="text-gray-700 dark:text-gray-300 max-w-[280px] truncate">
        {content}
      </p>

      <hr className="border-gray-200 dark:border-gray-600 my-1" />

      <div className="flex justify-between items-center">
        {visibility && (
          <span
            className={`px-2 py-1 text-xs font-semibold rounded-full ${
              visibility === "PUBLIC"
                ? "bg-green-100 text-green-800 dark:bg-green-700 dark:text-white"
                : "bg-yellow-100 text-yellow-800 dark:bg-yellow-600 dark:text-white"
            }`}
          >
            {visibility === "PUBLIC" ? "Public" : "Private"}
          </span>
        )}
        
        <div className="text-right">
          <p className="text-xs text-gray-500 dark:text-gray-400">{formattedDate}</p>
          {isShared && ownerName && (
            <p className="text-xs text-gray-500 dark:text-gray-400">Owner: {ownerName}</p>
          )}
        </div>
      </div>

      {onDelete && (
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(id); }}
          className="absolute top-2 right-4 text-red-500 hover:text-red-700"
          title="Delete Note"
        >
          <Trash size={19} />
        </button>
      )}
    </div>
  );
}
