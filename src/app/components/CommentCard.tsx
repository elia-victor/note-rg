"use client";

import { formatDate } from "@/helpers";

interface CommentCardProps {
  comment: {
    id: string; 
    content: string;
    userId: string;
    user: {
      name: string;
    };
    createdAt: Date;
  };
}

export default function CommentCard({ comment }: CommentCardProps) {
  return (
    <div className="bg-gray-300 dark:bg-gray-600 p-2 mb-2 item-center rounded">
      <div className="flex justify-between mb-3 items-center border-b border-gray-300 dark:border-gray-400">
        <p className="text-md font-bold text-gray-900 dark:text-gray-100">{comment.user.name}</p>
        <p className="text-sm font-bold text-gray-900 dark:text-gray-100">{formatDate(comment.createdAt)}</p>
      </div>
      <p className="text-sm text-gray-900 dark:text-gray-100 break-words">
        {comment.content}
      </p>
    </div>
  );
}
