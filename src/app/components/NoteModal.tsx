"use client";

import { useState, useEffect, KeyboardEvent } from "react";
import { X, UserPlus, XCircle, SendHorizontal } from "lucide-react";
import { Visibility, formatDate } from "@/helpers";

import CommentCard from "./CommentCard";

interface NoteModalProps {
  isOpen: boolean;
  currentUser: string;
  onClose: () => void;
  onSave: (
    title: string,
    content: string,
    noteId?: string,
    sharedUsers?: string[],
    visibility?: Visibility
  ) => void;
  note?: { id: string; title: string; content: string; ownerName: string; sharedWith?: { userId: string; name: string }[]; visibility?: Visibility, createdAt: Date };
}

interface User {
  id: string;
  name: string;
  email: string;
}

interface Comment {
  id: string;
  content: string;
  noteId: string;
  userId: string;
  createdAt: Date;
}

export default function NoteModal({ isOpen, currentUser, onClose, onSave, note }: NoteModalProps) {
  const [title, setTitle] = useState(note?.title || "");
  const [content, setContent] = useState(note?.content || "");
  const [sharedUsers, setSharedUsers] = useState<{ userId: string; name: string }[]>(note?.sharedWith || []);
  const [inputUser, setInputUser] = useState("");
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [visibility, setVisibility] = useState<Visibility>(note?.visibility || Visibility.PRIVATE);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentContent, setCommentContent] = useState("");
  const [loadingComment, setLoadingComment] = useState(true);

  const isAdd = !note
  const isOwnerNote = note?.ownerName === currentUser

  const fetchComments = async () => {
    try {
      setLoadingComment(true);
      const res = await fetch(`/api/comments?noteId=${note?.id}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch notes");

      const data = await res.json();
      setComments(data);
      setLoadingComment(false);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/users");
      if (!res.ok) throw new Error("Failed to fetch users");

      const data: User[] = await res.json();
      setAllUsers(data.filter((u) => u.name !== currentUser));
    } catch (err) {
      console.error("Fetch users error:", err);
    }
  };

  useEffect(() => {
    setTitle(note?.title || "");
    setContent(note?.content || "");
    setSharedUsers(note?.sharedWith || []);
    setInputUser("");
    setVisibility(note?.visibility || Visibility.PRIVATE);
  }, [note, isOpen]);

  useEffect(() => {
    if (isOpen) {
      fetchUsers();
      fetchComments();
    }
  }, [isOpen, currentUser]);

  useEffect(() => {
    setFilteredUsers(
      allUsers.filter(
        (u) => !sharedUsers.find(su => su.userId === u.id) && u.name.toLowerCase().includes(inputUser.toLowerCase())
      )
    );
  }, [inputUser, sharedUsers, allUsers]);

  if (!isOpen) return null;

  const handleSave = () => {
    if (!title.trim() || !content.trim()) return;
    onSave(
      title,
      content,
      note?.id,
      note?.sharedWith?.length === 0 ? (note.sharedWith ?? []).map(u => u.userId) : sharedUsers.map(u => u.userId),
      visibility
    );
    onClose();
  };

  const handleAddComment = async () => {
    if (!content.trim()) return;

    setCommentContent('');
    await fetch("/api/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content: commentContent,
        noteId: note?.id,
      }),
    });
    await fetchComments();
  };

  const handleAddUser = (user: User) => {
    if (!sharedUsers.find(u => u.userId === user.id)) {
      setSharedUsers([...sharedUsers, { userId: user.id, name: user.name }]);
    }
    setInputUser("");
  };

  const handleRemoveUser = (userId: string) => {
    setSharedUsers(sharedUsers.filter((u) => u.userId !== userId));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && filteredUsers.length > 0) {
      e.preventDefault();
      handleAddUser(filteredUsers[0]);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex justify-center items-center z-50 p-2">
      <div className={`bg-white dark:bg-gray-800 rounded-xl shadow-lg w-full max-w-xs md:max-w-lg p-4 relative animate-fadeIn flex flex-col overflow-hidden`}>
        {/* NOTE */}
        <div className="mb-3">
          <button
            onClick={onClose}
            className="absolute top-2 right-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
          >
            <X size={20} />
          </button>

          {/* Title */}
          <input
            type="text"
            placeholder="Title"
            value={title}
            disabled={!isAdd && !isOwnerNote}
            onChange={(e) => setTitle(e.target.value)}
            className={`w-full ${!(!isAdd && !isOwnerNote) && "border-b border-gray-300 dark:border-gray-600"} pb-2 mb-2 text-lg font-semibold bg-transparent text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none`}
          />

          {
            !isAdd && !isOwnerNote && (
              <div className="flex justify-between mb-3 border-b border-gray-300 dark:border-gray-600">
                <p className="text-sm text-gray-500 dark:text-gray-400">Owner: {note?.ownerName}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{formatDate(note?.createdAt)}</p>
              </div>
            )
          }

          {/* Content */}
          <textarea
            placeholder="Write your note..."
            disabled={!isAdd && !isOwnerNote}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={6}
            className="w-full scrollbar-hide resize-none bg-transparent text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none"
          />

          {/* Share users */}
          {
            <div className="flex justify-between">
              <div className="mt-3">
                <label className="block text-gray-700 dark:text-gray-300 mb-1">Share with:</label>
                {
                  !isAdd && !isOwnerNote && sharedUsers.length === 0 && (
                    <p className="text-sm text-gray-900 dark:text-gray-100 break-words">
                      { isOwnerNote && note?.visibility === Visibility.PRIVATE ? 'No users shared' : 'Visible to everyone'}
                    </p>
                  )
                }
                {/* Chips */}
                <div className="flex flex-wrap gap-2 mb-2">
                  {sharedUsers.map((user) => (
                    <span
                      key={user.userId}
                      className="flex items-center bg-blue-100 dark:bg-blue-700 text-blue-800 dark:text-white px-2 py-1 rounded-full text-sm"
                    >
                      {user.name}
                      {
                        !(!isAdd && !isOwnerNote) && (
                          <XCircle
                            className="ml-1 cursor-pointer hover:text-red-500"
                            size={16}
                            onClick={() => handleRemoveUser(user.userId)}
                          />
                        )
                      }
                    </span>
                  ))}
                </div>

                {/* Input and button */}
                {
                  !(!isAdd && !isOwnerNote) && (
                    <div className="relative flex gap-2">
                      <input
                        type="text"
                        placeholder="Type a user..."
                        value={inputUser}
                        onChange={(e) => setInputUser(e.target.value)}
                        onKeyDown={handleKeyDown}
                        className="flex-1 border border-gray-300 dark:border-gray-600 rounded-lg px-2 py-1 bg-transparent text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none"
                      />
                      <button
                        onClick={() => filteredUsers.length > 0 && handleAddUser(filteredUsers[0])}
                        className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded-lg"
                        title="Add user"
                      >
                        <UserPlus size={16} />
                      </button>

                      {/* Autocomplete dropdown */}
                      {filteredUsers.length > 0 && inputUser && (
                        <ul className="absolute top-full left-0 right-0 mt-1 max-h-40 overflow-y-auto border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 rounded-lg shadow z-10">
                          {filteredUsers.map((user) => (
                            <li
                              key={user.id}
                              className="px-2 py-1 cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-600"
                              onClick={() => handleAddUser(user)}
                            >
                              {user.name} ({user.email})
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )
                }
              </div>
              {/* Visibility on Shared Users */}
              {
                !isAdd && !isOwnerNote && (
                  <div className="mt-3">
                    <label className="block text-gray-700 dark:text-gray-300 mb-1">Visibility:</label>
                    <span
                      className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        visibility === "PUBLIC"
                          ? "bg-green-100 text-green-800 dark:bg-green-700 dark:text-white"
                          : "bg-yellow-100 text-yellow-800 dark:bg-yellow-600 dark:text-white"
                      }`}
                    >
                      {visibility === "PUBLIC" ? "Public" : "Private"}
                    </span>
                  </div>
                )
              }
            </div>
          }

          {/* Visibility switch */}
          {
            !(!isAdd && !isOwnerNote) && (
              <div className="flex items-center mt-3 gap-2">
                <label className="block text-gray-700 dark:text-gray-300">Visibility</label>
                <div className="flex items-center gap-1">
                  <span
                    className={`cursor-pointer px-3 py-1 rounded-l-lg ${
                      visibility === Visibility.PRIVATE
                        ? "bg-yellow-500 text-white"
                        : "bg-gray-300 dark:bg-gray-600 text-gray-800 dark:text-gray-200"
                    }`}
                    onClick={() => setVisibility(Visibility.PRIVATE)}
                  >
                    Private
                  </span>
                  <span
                    className={`cursor-pointer px-3 py-1 rounded-r-lg ${
                      visibility === Visibility.PUBLIC
                        ? "bg-green-500 text-white"
                        : "bg-gray-300 dark:bg-gray-600 text-gray-800 dark:text-gray-200"
                    }`}
                    onClick={() => setVisibility(Visibility.PUBLIC)}
                  >
                    Public
                  </span>
                </div>
              </div>
            )
          }

          {
            !(!isAdd && !isOwnerNote) && (
              <button
                disabled={isOwnerNote}
                onClick={handleSave}
                className="mt-4 w-full bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg transition-colors"
              >
                {isAdd ? 'Save' : 'Edit'}
              </button>
            )
          }
        </div>
        {/* COMMENTS */}
        {
          !isAdd && (
            <div className="max-h-[50%] pt-2 border-t border-gray-300 dark:border-gray-600">
              <p className="text-xl font-bold text-gray-900 dark:text-gray-100">Comments</p>
              {
                !loadingComment ? (
                  <>
                    {/* LIST COMMENTS */}
                    <div className="h-40 mb-8 pb-5 overflow-y-auto scrollbar-hide rounded">
                      {comments && comments.length > 0 ? (
                        comments.map((c) => (
                          <CommentCard key={c.id} comment={c} />
                        ))
                      ) : (
                        <p className="text-center text-md text-gray-900 dark:text-gray-100">
                          No comments yet
                        </p>
                      )}
                    </div>
                    {/* INPUT COMMENTS */}
                    <div className="absolute bottom-3 inset-x-4 flex gap-2">
                      <input
                        type="text"
                        placeholder="Add comment..."
                        value={commentContent}
                        onChange={(e) => setCommentContent(e.target.value)}
                        className="flex-1 border border-gray-300 dark:border-gray-600 rounded-lg px-2 py-1 bg-transparent text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none"
                      />
                      <button
                        onClick={() => handleAddComment()}
                        className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded-lg"
                        title="Add user"
                      >
                        <SendHorizontal size={16} />
                      </button>
                    </div>
                  </>
                ) : (
                  <p className="text-md text-center text-gray-900 dark:text-gray-100">Loading Comment...</p>
                )
              }
            </div>
          )
        }
      </div>
    </div>
  );
}
