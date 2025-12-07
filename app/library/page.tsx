// app/library/page.tsx
"use client";

import { useState, useEffect } from "react";
import api from "../lib/api";
import CreateFlashcardModal from "../components/CreateFlashcardModal";
import Breadcrumb from "../components/Breadcrumb";

import {
  Search,
  Filter,
  BookOpen,
  Clock,
  TrendingUp,
  Plus,
  ChevronDown,
  X,
} from "lucide-react";

interface FlashcardData {
  _id: string;
  question: string;
  answer: string;
  tags: string[];
  difficulty: "easy" | "medium" | "hard";
  createdAt: string;
  nextReview: string;
  interval: number;
  repetitions: number;
  successRate: number;
}

export default function LibraryPage() {
  const [flashcards, setFlashcards] = useState<FlashcardData[]>([]);
  const [filteredCards, setFilteredCards] = useState<FlashcardData[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("all");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [availableTags, setAvailableTags] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<
    "newest" | "oldest" | "difficulty" | "due"
  >("newest");

  useEffect(() => {
    fetchFlashcards();
  }, []);

  useEffect(() => {
    filterAndSortCards();
  }, [flashcards, searchQuery, selectedDifficulty, selectedTags, sortBy]);

  const fetchFlashcards = async () => {
    try {
      setLoading(true);
      const response = await api.get("/flashcards");

      let data = response.data;
      let cardsArray: FlashcardData[] = [];

      if (Array.isArray(data)) cardsArray = data;
      else if (data?.cards) cardsArray = data.cards;
      else if (data?.flashcards) cardsArray = data.flashcards;

      setFlashcards(cardsArray);

      // Extract unique tags
      const allTags = cardsArray.flatMap((card) => card.tags || []);
      const uniqueTags = Array.from(new Set(allTags)).filter(Boolean);
      setAvailableTags(uniqueTags);
    } catch (error) {
      console.error("Error fetching flashcards:", error);
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortCards = () => {
    let filtered = [...flashcards];

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (card) =>
          card.question.toLowerCase().includes(query) ||
          card.answer.toLowerCase().includes(query) ||
          card.tags?.some((tag) => tag.toLowerCase().includes(query))
      );
    }

    // Difficulty filter
    if (selectedDifficulty !== "all") {
      filtered = filtered.filter(
        (card) => card.difficulty === selectedDifficulty
      );
    }

    // Tag filter
    if (selectedTags.length > 0) {
      filtered = filtered.filter((card) =>
        selectedTags.every((tag) => card.tags?.includes(tag))
      );
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "newest":
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        case "oldest":
          return (
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
        case "difficulty":
          const difficultyOrder = { easy: 1, medium: 2, hard: 3 };
          return difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty];
        case "due":
          return (
            new Date(a.nextReview).getTime() - new Date(b.nextReview).getTime()
          );
        default:
          return 0;
      }
    });

    setFilteredCards(filtered);
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedDifficulty("all");
    setSelectedTags([]);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this flashcard?")) {
      try {
        await api.delete(`/flashcards/${id}`);
        setFlashcards((prev) => prev.filter((card) => card._id !== id));
      } catch (error: any) {
        console.error("Delete error:", error);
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
          <p className="text-gray-600">Loading library...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-12">
      <CreateFlashcardModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSuccess={fetchFlashcards}
      />

      <div className="container mx-auto px-6">
        {/* Breadcrumb */}
        <Breadcrumb />

        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Flashcard Library
              </h1>
              <p className="text-gray-600">
                {flashcards.length} total flashcards • {filteredCards.length}{" "}
                filtered
              </p>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="hidden md:flex items-center gap-2 px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-900 transition"
            >
              <Plus className="w-5 h-5" />
              <span>Create New</span>
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search flashcards..."
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                />
              </div>
            </div>

            {/* Difficulty Filter */}
            <div className="relative">
              <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                className="appearance-none w-full md:w-48 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent pr-10"
              >
                <option value="all">All Difficulties</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
            </div>

            {/* Sort */}
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="appearance-none w-full md:w-48 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent pr-10"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="difficulty">Difficulty</option>
                <option value="due">Due Date</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
            </div>
          </div>

          {/* Tags Filter */}
          {availableTags.length > 0 && (
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-3">
                <Filter className="w-5 h-5 text-gray-400" />
                <span className="text-sm font-medium text-gray-700">
                  Filter by Tags:
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {availableTags.slice(0, 10).map((tag) => (
                  <button
                    key={tag}
                    onClick={() => toggleTag(tag)}
                    className={`px-3 py-1.5 rounded-lg text-sm transition ${
                      selectedTags.includes(tag)
                        ? "bg-black text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Active Filters */}
          {(searchQuery ||
            selectedDifficulty !== "all" ||
            selectedTags.length > 0) && (
            <div className="flex items-center justify-between pt-4 border-t border-gray-200">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Active filters:</span>
                {searchQuery && (
                  <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-sm">
                    Search: "{searchQuery}"
                  </span>
                )}
                {selectedDifficulty !== "all" && (
                  <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-sm">
                    Difficulty: {selectedDifficulty}
                  </span>
                )}
                {selectedTags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-sm"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <button
                onClick={clearFilters}
                className="text-sm text-gray-500 hover:text-black flex items-center gap-1"
              >
                <X className="w-4 h-4" />
                Clear all
              </button>
            </div>
          )}
        </div>

        {/* Flashcards Grid */}
        <div className="mb-8">
          {filteredCards.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
              <div className="w-20 h-20 mx-auto mb-6 rounded-lg bg-gray-100 flex items-center justify-center">
                <BookOpen className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                No flashcards found
              </h3>
              <p className="text-gray-600 mb-8">
                {flashcards.length === 0
                  ? "Create your first flashcard to get started."
                  : "Try adjusting your filters or search query."}
              </p>
              {flashcards.length === 0 && (
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-900 transition"
                >
                  Create First Flashcard
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCards.map((card) => (
                <div
                  key={card._id}
                  className="bg-white border border-gray-200 rounded-xl p-6 hover:border-gray-300 transition-colors"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${
                          card.difficulty === "easy"
                            ? "bg-green-50 text-green-700"
                            : card.difficulty === "medium"
                            ? "bg-yellow-50 text-yellow-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {card.difficulty}
                      </span>
                      <span className="text-xs text-gray-500">
                        {new Date(card.nextReview).toLocaleDateString()}
                      </span>
                    </div>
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

                  <div className="flex flex-wrap gap-2 mb-4">
                    {card.tags?.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded"
                      >
                        {tag}
                      </span>
                    ))}
                    {card.tags && card.tags.length > 3 && (
                      <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded">
                        +{card.tags.length - 3}
                      </span>
                    )}
                  </div>

                  <div className="pt-4 border-t border-gray-100">
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div>
                        <div className="text-xs text-gray-500 mb-1">
                          Interval
                        </div>
                        <div className="text-sm font-medium text-gray-900">
                          {card.interval}d
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500 mb-1">
                          Reviews
                        </div>
                        <div className="text-sm font-medium text-gray-900">
                          {card.repetitions}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500 mb-1">
                          Success
                        </div>
                        <div className="text-sm font-medium text-gray-900">
                          {Math.round(card.successRate || 0)}%
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Library Stats
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center mx-auto mb-3">
                <BookOpen className="w-6 h-6 text-gray-600" />
              </div>
              <div className="text-2xl font-bold text-gray-900">
                {flashcards.length}
              </div>
              <p className="text-sm text-gray-600">Total Cards</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center mx-auto mb-3">
                <Clock className="w-6 h-6 text-gray-600" />
              </div>
              <div className="text-2xl font-bold text-gray-900">
                {
                  flashcards.filter((c) => new Date(c.nextReview) <= new Date())
                    .length
                }
              </div>
              <p className="text-sm text-gray-600">Due Today</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center mx-auto mb-3">
                <TrendingUp className="w-6 h-6 text-gray-600" />
              </div>
              <div className="text-2xl font-bold text-gray-900">
                {flashcards.length > 0
                  ? Math.round(
                      flashcards.reduce(
                        (acc, c) => acc + (c.successRate || 0),
                        0
                      ) / flashcards.length
                    )
                  : 0}
                %
              </div>
              <p className="text-sm text-gray-600">Avg Success</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center mx-auto mb-3">
                <span className="text-lg font-bold text-gray-600">✏️</span>
              </div>
              <div className="text-2xl font-bold text-gray-900">
                {new Set(flashcards.flatMap((c) => c.tags || [])).size}
              </div>
              <p className="text-sm text-gray-600">Unique Tags</p>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Action Button */}
      <button
        onClick={() => setShowCreateModal(true)}
        className="fixed bottom-8 right-8 md:hidden w-14 h-14 rounded-full bg-black text-white shadow-lg flex items-center justify-center z-40 hover:bg-gray-900 transition"
      >
        <Plus className="w-6 h-6" />
      </button>
    </div>
  );
}
