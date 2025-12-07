// app/dashboard/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation"; // Add this import
import api from "../lib/api";
import CreateFlashcardModal from "../components/CreateFlashcardModal";
import Flashcard from "../components/Flashcard";
import {
  BookOpen,
  Clock,
  Target,
  TrendingUp,
  Plus,
  ChevronRight,
  Sparkles // Add this import
} from "lucide-react";

interface FlashcardData {
  _id: string;
  question: string;
  answer: string;
  tags: string[];
  difficulty: "easy" | "medium" | "hard";
  createdAt: string;
  nextReview?: string;
}

export default function Dashboard() {
  const router = useRouter(); // Initialize router
  const [flashcards, setFlashcards] = useState<FlashcardData[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [stats, setStats] = useState({
    totalCards: 0,
    dueToday: 0,
    mastered: 0,
    streak: 7,
  });

  useEffect(() => {
    fetchFlashcards();
    fetchStats();
  }, []);

  const fetchFlashcards = async () => {
    try {
      setLoading(true);
      const response = await api.get("/flashcards");

      let data = response.data;
      let cardsArray: FlashcardData[] = [];

      if (Array.isArray(data)) cardsArray = data;
      else if (data?.cards) cardsArray = data.cards;
      else if (data?.flashcards) cardsArray = data.flashcards;

      setFlashcards(cardsArray.slice(0, 4));
    } catch (error) {
      console.error("Error fetching flashcards:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await api.get("/flashcards/stats");
      setStats({
        totalCards: response.data.overview?.totalCards || 0,
        dueToday: response.data.overview?.dueCards || 0,
        mastered: response.data.overview?.masteredCards || 0,
        streak: 7,
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this flashcard?")) {
      try {
        await api.delete(`/flashcards/${id}`);
        setFlashcards((prev) => prev.filter((card) => card._id !== id));
        fetchStats();
      } catch (error: any) {
        console.error("Delete error details:", error);
        alert(
          `Failed to delete: ${error.response?.data?.message || error.message}`
        );
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-2 border-black border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-12">
      <CreateFlashcardModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSuccess={() => {
          fetchFlashcards();
          fetchStats();
        }}
      />

      <div className="container mx-auto px-6">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back
          </h1>
          <p className="text-gray-600">
            {stats.dueToday > 0
              ? `You have ${stats.dueToday} cards to review today.`
              : "All caught up! No reviews due today."}
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <BookOpen className="w-6 h-6 text-gray-400" />
              <span className="text-xs text-gray-500">Total</span>
            </div>
            <div className="text-2xl font-bold text-gray-900">
              {stats.totalCards}
            </div>
            <p className="text-sm text-gray-600 mt-1">Flashcards</p>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <Clock className="w-6 h-6 text-gray-400" />
              <span className="text-xs text-gray-500">Due</span>
            </div>
            <div className="text-2xl font-bold text-gray-900">
              {stats.dueToday}
            </div>
            <p className="text-sm text-gray-600 mt-1">Today</p>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <Target className="w-6 h-6 text-gray-400" />
              <span className="text-xs text-gray-500">Mastered</span>
            </div>
            <div className="text-2xl font-bold text-gray-900">
              {stats.mastered}
            </div>
            <p className="text-sm text-gray-600 mt-1">Cards</p>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <TrendingUp className="w-6 h-6 text-gray-400" />
              <span className="text-xs text-gray-500">Streak</span>
            </div>
            <div className="text-2xl font-bold text-gray-900">
              {stats.streak}
            </div>
            <p className="text-sm text-gray-600 mt-1">Days</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-900">Quick Actions</h2>
            <button className="text-sm text-gray-500 hover:text-black flex items-center gap-1">
              View all <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button 
              onClick={() => router.push("/study")}
              className="bg-white border border-gray-200 rounded-xl p-6 text-left hover:border-black transition-colors"
            >
              <div className="w-12 h-12 rounded-lg bg-black flex items-center justify-center mb-4">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Start Review</h3>
              <p className="text-sm text-gray-600">
                Review {stats.dueToday} due cards
              </p>
            </button>

            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-white border border-gray-200 rounded-xl p-6 text-left hover:border-black transition-colors"
            >
              <div className="w-12 h-12 rounded-lg bg-black flex items-center justify-center mb-4">
                <Plus className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Create New</h3>
              <p className="text-sm text-gray-600">Add a new flashcard</p>
            </button>

            <button
              onClick={() => router.push("/ai-generate")}
              className="bg-white border border-gray-200 rounded-xl p-6 text-left hover:border-black transition-colors"
            >
              <div className="w-12 h-12 rounded-lg bg-black flex items-center justify-center mb-4">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">AI Generate</h3>
              <p className="text-sm text-gray-600">Generate from text</p>
            </button>
          </div>
        </div>

        {/* Recent Flashcards */}
        <div className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-900">
              Recent Flashcards
            </h2>
            <button className="text-sm text-gray-500 hover:text-black flex items-center gap-1">
              View all <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {flashcards.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
              <div className="w-16 h-16 mx-auto mb-6 rounded-lg bg-gray-100 flex items-center justify-center">
                <BookOpen className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                No flashcards yet
              </h3>
              <p className="text-gray-600 mb-8 max-w-sm mx-auto">
                Create your first flashcard to start your learning journey.
              </p>
              <button
                onClick={() => setShowCreateModal(true)}
                className="px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-900 transition"
              >
                Create First Flashcard
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {flashcards.map((card) => (
                <div
                  key={card._id}
                  className="bg-white border border-gray-200 rounded-xl p-6 hover:border-gray-300 transition-colors"
                >
                  <div className="flex justify-between items-start mb-4">
                    <span
                      className={`px-3 py-1 rounded text-xs font-medium ${
                        card.difficulty === "easy"
                          ? "bg-green-50 text-green-700"
                          : card.difficulty === "medium"
                          ? "bg-yellow-50 text-yellow-700"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      {card.difficulty}
                    </span>
                    <button
                      onClick={() => handleDelete(card._id)}
                      className="text-gray-400 hover:text-red-600 transition"
                    >
                      ✕
                    </button>
                  </div>

                  <h3 className="font-semibold text-gray-900 mb-3 line-clamp-2">
                    {card.question}
                  </h3>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                    {card.answer}
                  </p>

                  <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                    <div className="flex gap-2">
                      {card.tags?.slice(0, 2).map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <span className="text-xs text-gray-500">
                      {new Date(card.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Study Session */}
        <div className="bg-white border border-gray-200 rounded-xl p-8">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">
                Study Session
              </h2>
              <p className="text-gray-600">Practice with spaced repetition</p>
            </div>
            <button 
              onClick={() => router.push("/study")}
              className="px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-900 transition"
            >
              Start Session
            </button>
          </div>

          {flashcards.length > 0 ? (
            <div className="max-w-2xl mx-auto">
              <Flashcard
                question={flashcards[0].question}
                answer={flashcards[0].answer}
                difficulty={flashcards[0].difficulty}
                tags={flashcards[0].tags}
                onDelete={() => handleDelete(flashcards[0]._id)}
              />
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500">Add flashcards to start studying</p>
            </div>
          )}
        </div>
      </div>

      {/* Floating Action Button */}
      <button
        onClick={() => setShowCreateModal(true)}
        className="fixed bottom-8 right-8 lg:hidden w-14 h-14 rounded-full bg-black text-white shadow-lg flex items-center justify-center z-40 hover:bg-gray-900 transition"
      >
        <Plus className="w-6 h-6" />
      </button>
    </div>
  );
}