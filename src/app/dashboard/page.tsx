"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Plus } from "lucide-react";
import NoteCard from "@/app/components/NoteCard";
import NoteModal from "@/app/components/NoteModal";
import { Visibility } from "@/helpers";

interface Note {
  id: string;
  title: string;
  content: string;
  ownerId: string;
  userName?: string;
  createdAt: Date;
}

export default function Dashboard() {
  const router = useRouter();
  const [userName, setUserName] = useState("");
  const [notes, setNotes] = useState<Note[]>([]);
  const [sharedNotes, setSharedNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [modalViewOnly, setModalViewOnly] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editNote, setEditNote] = useState<Note | undefined>(undefined);

  const getCookie = (name: string) => {
    return document.cookie
      .split("; ")
      .find((row) => row.startsWith(`${name}=`))
      ?.split("=")[1];
  };

  const fetchNotes = async () => {
    try {
      const res = await fetch("/api/notes", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch notes");

      const data = await res.json();
      setNotes(data.userNotes)
      setSharedNotes(data.sharedNotes)
      setLoading(false);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const name = getCookie("userName");
    if (name) setUserName(decodeURIComponent(name));
    fetchNotes();
  }, []);

  const handleLogout = async () => {
    await fetch("/api/logout", { method: "POST" });
    router.push("/login");
  };

  const handleAddNote = () => {
    setEditNote(undefined);
    setModalOpen(true);
  };

  const handleEditNote = (note: Note) => {
    setEditNote(note);
    setModalOpen(true);
    setModalViewOnly(!note)
  };

  const handleSaveNote = async (
    title: string,
    content: string,
    noteId?: string,
    sharedWith?: string[] | { id: string; name: string }[],
    visibility: Visibility = Visibility.PRIVATE
  ) => {
    try {
      const method = noteId ? "PUT" : "POST";
      const url = noteId ? `/api/notes/${noteId}` : "/api/notes";

      // Only include sharedWith if it's a non-empty array
      const bodyData: any = { title, content, visibility };
      if (sharedWith && sharedWith.length > 0) {
        bodyData.sharedWith = sharedWith;
      }

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyData),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to save note");
      }

      fetchNotes();
    } catch (err: any) {
      console.error("Save note error:", err.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this note?")) return;
    const res = await fetch(`/api/notes/${id}`, { method: "DELETE" });
    if (res.ok) fetchNotes();
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          Welcome, {userName || "User"}
        </h1>
        <div className="flex space-x-4">
          <button
            onClick={handleAddNote}
            className="bg-green-500 hover:bg-green-600 text-white p-2 rounded-lg"
            title="Add Note"
          >
            <Plus size={20} />
          </button>
          <button
            onClick={handleLogout}
            className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg"
            title="Logout"
          >
            <LogOut size={20} />
          </button>
        </div>
      </div>

      {/* Notes */}
      {loading ? (
        <p className="text-gray-700 dark:text-gray-300">Loading notes...</p>
      ) : (
        <div className="flex gap-6">
          {/* My Notes */}
          <div className="flex-1">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
              My Notes
            </h2>
            {notes.length === 0 ? (
              <p className="text-gray-700 dark:text-gray-300">No notes</p>
            ) : (
              notes.map((note) => (
                <NoteCard key={note.id} note={note} onDelete={handleDelete} onEdit={() => handleEditNote(note)} />
              ))
            )}
          </div>

          {/* Vertical Separator */}
          <div className="w-px bg-gray-300 dark:bg-gray-600"></div>

          {/* Shared Notes */}
          <div className="flex-1">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
              Shared With Me
            </h2>
            {sharedNotes.length === 0 ? (
              <p className="text-gray-700 dark:text-gray-300">No shared notes.</p>
            ) : (
              sharedNotes.map((note) => (
                <NoteCard currentUser={userName} key={note.id} note={note} onEdit={() => handleEditNote(note)} />
              ))
            )}
          </div>
        </div>
      )}

      {/* Note Modal */}
      <NoteModal
        currentUser={userName}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveNote}
        viewOnly={modalViewOnly}
        note={editNote}
      />
    </div>
  );
}
