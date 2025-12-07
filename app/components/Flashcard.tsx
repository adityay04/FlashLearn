// components/Flashcard.tsx
"use client";

import { useState } from "react";
import { RotateCw, Edit2, Trash2, Eye, EyeOff } from "lucide-react";

interface FlashcardProps {
  question: string;
  answer: string;
  difficulty?: "easy" | "medium" | "hard";
  tags?: string[];
  onEdit?: () => void;
  onDelete?: () => void;
}

export default function Flashcard({
  question,
  answer,
  difficulty = "medium",
  tags = [],
  onEdit,
  onDelete
}: FlashcardProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const difficultyConfig = {
    easy: { color: "text-green-600", bg: "bg-green-50" },
    medium: { color: "text-yellow-600", bg: "bg-yellow-50" },
    hard: { color: "text-red-600", bg: "bg-red-50" }
  };

  const config = difficultyConfig[difficulty];

  return (
    <div className="w-full max-w-lg mx-auto">
      <div className="relative h-80">
        {/* Front */}
        <div className={`absolute inset-0 w-full h-full transition-all duration-500 ${
          isFlipped ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}>
          <div className="h-full bg-white border border-gray-200 rounded-xl shadow-sm">
            <div className="p-8 flex flex-col h-full">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                  <span className={`px-3 py-1 rounded text-sm font-medium ${config.bg} ${config.color}`}>
                    {difficulty}
                  </span>
                </div>
                
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowAnswer(!showAnswer)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition"
                  >
                    {showAnswer ? (
                      <EyeOff className="w-5 h-5 text-gray-500" />
                    ) : (
                      <Eye className="w-5 h-5 text-gray-500" />
                    )}
                  </button>
                  <button
                    onClick={() => setIsFlipped(true)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition"
                  >
                    <RotateCw className="w-5 h-5 text-gray-500" />
                  </button>
                </div>
              </div>

              <div className="flex-1 flex flex-col justify-center">
                <div className="text-center">
                  <span className="text-sm font-medium text-gray-500 mb-2 block">QUESTION</span>
                  <h3 className="text-xl font-semibold text-gray-900 leading-relaxed">
                    {question}
                  </h3>
                </div>
              </div>

              <div className="pt-6 border-t border-gray-100">
                <div className="flex justify-between items-center">
                  <div className="flex gap-2">
                    {tags.map((tag) => (
                      <span key={tag} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <button
                    onClick={() => setIsFlipped(true)}
                    className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-900 transition text-sm"
                  >
                    Show Answer
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Back */}
        <div className={`absolute inset-0 w-full h-full transition-all duration-500 ${
          isFlipped ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}>
          <div className="h-full bg-gray-50 border border-gray-200 rounded-xl shadow-sm">
            <div className="p-8 flex flex-col h-full">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                  <span className="px-3 py-1 rounded text-sm font-medium bg-blue-50 text-blue-600">
                    ANSWER
                  </span>
                </div>
                
                <button
                  onClick={() => setIsFlipped(false)}
                  className="p-2 hover:bg-gray-200 rounded-lg transition"
                >
                  <RotateCw className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <div className="flex-1 flex flex-col justify-center">
                <div className="text-center">
                  <span className="text-sm font-medium text-gray-500 mb-2 block">ANSWER</span>
                  <p className="text-lg text-gray-900 leading-relaxed">
                    {answer}
                  </p>
                </div>
              </div>

              <div className="pt-6 border-t border-gray-200">
                <div className="flex justify-between items-center">
                  <div className="flex gap-2">
                    {onEdit && (
                      <button
                        onClick={onEdit}
                        className="px-3 py-1.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition text-sm flex items-center gap-1"
                      >
                        <Edit2 className="w-4 h-4" />
                        Edit
                      </button>
                    )}
                    {onDelete && (
                      <button
                        onClick={onDelete}
                        className="px-3 py-1.5 border border-red-200 text-red-600 rounded-lg hover:bg-red-50 transition text-sm flex items-center gap-1"
                      >
                        <Trash2 className="w-4 h-4" />
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Answer Preview */}
      {showAnswer && !isFlipped && (
        <div className="mt-4 p-4 bg-gray-50 border border-gray-200 rounded-lg">
          <div className="flex justify-between items-start mb-2">
            <span className="text-sm font-medium text-gray-700">Answer Preview</span>
            <button
              onClick={() => setShowAnswer(false)}
              className="text-gray-500 hover:text-gray-700 text-sm"
            >
              Hide
            </button>
          </div>
          <p className="text-gray-600">{answer}</p>
        </div>
      )}
    </div>
  );
}