// app/ai-generate/page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import api from "../lib/api";
import Breadcrumb from "../components/Breadcrumb";

import {
  Sparkles,
  Wand2,
  Zap,
  Brain,
  BookOpen,
  Copy,
  Check,
  RefreshCw,
  Download,
  ChevronDown,
  AlertCircle,
} from "lucide-react";

interface GeneratedFlashcard {
  question: string;
  answer: string;
  tags?: string[];
  difficulty?: "easy" | "medium" | "hard";
}

export default function AIGeneratePage() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [generating, setGenerating] = useState(false);
  const [flashcards, setFlashcards] = useState<GeneratedFlashcard[]>([]);
  const [selectedCards, setSelectedCards] = useState<number[]>([]);
  const [saving, setSaving] = useState(false);
  const [count, setCount] = useState(5);
  const [selectedCategory, setSelectedCategory] = useState<string>("auto");
  const [error, setError] = useState<string>("");
  const [copied, setCopied] = useState(false);

  // Example texts for quick start
  const exampleTexts = [
    {
      title: "React Hooks",
      text: "React Hooks are functions that let you use state and other React features without writing a class. useState is a Hook that lets you add React state to function components. useEffect is a Hook that lets you perform side effects in function components. Custom Hooks let you extract component logic into reusable functions.",
      category: "webdev",
    },
    {
      title: "JavaScript Promises",
      text: "A Promise in JavaScript is an object representing the eventual completion or failure of an asynchronous operation. Promises have three states: pending, fulfilled, and rejected. You can chain promises using .then() and handle errors with .catch(). Async/await is syntactic sugar built on top of promises that makes asynchronous code easier to write and read.",
      category: "javascript",
    },
    {
      title: "Binary Search",
      text: "Binary Search is an efficient algorithm for finding an item from a sorted list. It works by repeatedly dividing in half the portion of the list that could contain the item. Time complexity is O(log n). The algorithm compares the target value to the middle element of the array and eliminates half of the remaining elements in each iteration.",
      category: "dsa",
    },
  ];

  const categories = [
    {
      id: "auto",
      name: "Auto-detect",
      description: "Let AI detect the category",
    },
    {
      id: "webdev",
      name: "Web Development",
      description: "React, Node.js, APIs",
    },
    {
      id: "javascript",
      name: "JavaScript",
      description: "ES6+, async/await, closures",
    },
    {
      id: "dsa",
      name: "Data Structures",
      description: "Algorithms, complexity",
    },
    {
      id: "cloud",
      name: "Cloud & DevOps",
      description: "Docker, Kubernetes, AWS",
    },
    { id: "general", name: "General", description: "Any topic or subject" },
  ];

  const handleGenerate = async () => {
    if (!text.trim()) {
      setError("Please enter some text to generate flashcards from");
      return;
    }

    if (text.trim().length < 30) {
      setError("Text should be at least 30 characters for better results");
      return;
    }

    setGenerating(true);
    setError("");
    setFlashcards([]);
    setSelectedCards([]);

    try {
      console.log("Generating flashcards with:", {
        text: text.trim(),
        count,
        category: selectedCategory,
      });

      const response = await api.post("/ai/generate", {
        text: text.trim(),
        count: count,
        category: selectedCategory,
      });

      console.log("Generation response:", response.data);

      // Handle different response formats
      let generatedCards: GeneratedFlashcard[] = [];

      if (response.data.flashcards && Array.isArray(response.data.flashcards)) {
        generatedCards = response.data.flashcards;
      } else if (Array.isArray(response.data)) {
        generatedCards = response.data;
      } else if (response.data.cards && Array.isArray(response.data.cards)) {
        generatedCards = response.data.cards;
      } else if (Array.isArray(response.data.data)) {
        generatedCards = response.data.data;
      } else {
        // If no array found, try to create from response object
        console.warn(
          "Unexpected response format, attempting to parse:",
          response.data
        );
        if (response.data.question && response.data.answer) {
          generatedCards = [response.data];
        }
      }

      if (generatedCards.length === 0) {
        setError(
          "No flashcards were generated. Try different text or check the backend."
        );
      } else {
        setFlashcards(generatedCards);
      }
    } catch (error: any) {
      console.error("Generation error:", error);

      let errorMessage = "Failed to generate flashcards. ";

      if (error.response) {
        // Server responded with error
        errorMessage +=
          error.response.data?.message || `Status: ${error.response.status}`;
      } else if (error.request) {
        // No response received
        errorMessage += "No response from server. Is the backend running?";
      } else {
        // Request setup error
        errorMessage += error.message;
      }

      setError(errorMessage);
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveSelected = async () => {
    if (selectedCards.length === 0) {
      setError("Please select at least one flashcard to save");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const cardsToSave = flashcards.filter((_, index) =>
        selectedCards.includes(index)
      );

      console.log("Saving cards:", cardsToSave);

      const response = await api.post("/flashcards/batch", {
        flashcards: cardsToSave,
      });

      console.log("Save response:", response.data);

      alert(
        `✅ Successfully saved ${selectedCards.length} flashcards to your library!`
      );
      setSelectedCards([]);

      // Redirect to library after a delay
      setTimeout(() => {
        router.push("/library");
      }, 1500);
    } catch (error: any) {
      console.error("Save error:", error);
      setError(
        error.response?.data?.message ||
          "Failed to save flashcards. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSelectAll = () => {
    if (selectedCards.length === flashcards.length) {
      setSelectedCards([]);
    } else {
      setSelectedCards(flashcards.map((_, index) => index));
    }
  };

  const handleSelectCard = (index: number) => {
    setSelectedCards((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  const handleUseExample = (exampleText: string, category: string) => {
    setText(exampleText);
    setSelectedCategory(category);
    setError("");
  };

  const handleCopyText = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClear = () => {
    setText("");
    setFlashcards([]);
    setSelectedCards([]);
    setError("");
  };

  const handleRetry = () => {
    if (text.trim()) {
      handleGenerate();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-12">
      <div className="container mx-auto px-6 max-w-6xl">
        {/* Breadcrumb */}
        <Breadcrumb />

        {/* Header */}
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-3 px-6 py-3 bg-black text-white rounded-full mb-4">
            <Sparkles className="w-5 h-5" />
            <span className="font-semibold">AI Flashcard Generator</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-3">
            Generate Flashcards from Text
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Paste any text, article, or notes and let AI create intelligent
            flashcards for you.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
            <div className="flex-1">
              <p className="text-red-700">{error}</p>
              {text.trim() && (
                <button
                  onClick={handleRetry}
                  className="mt-2 px-3 py-1 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200 transition"
                >
                  Try Again
                </button>
              )}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Input & Controls */}
          <div className="lg:col-span-2">
            {/* Input Section */}
            <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
              <div className="flex justify-between items-center mb-4">
                <label className="block text-sm font-semibold text-gray-900">
                  Enter your text
                </label>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopyText}
                    className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition flex items-center gap-1"
                  >
                    {copied ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                    {copied ? "Copied!" : "Copy"}
                  </button>
                  <button
                    onClick={handleClear}
                    className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                  >
                    Clear
                  </button>
                </div>
              </div>

              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste your text here (articles, lecture notes, documentation, etc.)...
                
Example: 'React is a JavaScript library for building user interfaces. It uses a component-based architecture where each component manages its own state and renders UI based on that state.'"
                className="w-full h-64 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent resize-none"
              />

              <div className="flex justify-between items-center mt-3 text-sm text-gray-500">
                <span>{text.length} characters</span>
                <span>Minimum 30 characters recommended</span>
              </div>
            </div>

            {/* Quick Examples */}
            <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
              <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Zap className="w-4 h-4" />
                Quick Examples (Try these!)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {exampleTexts.map((example, index) => (
                  <button
                    key={index}
                    onClick={() =>
                      handleUseExample(example.text, example.category)
                    }
                    className="p-4 border border-gray-200 rounded-lg hover:border-black transition text-left"
                  >
                    <div className="text-sm font-medium text-gray-900 mb-1">
                      {example.title}
                    </div>
                    <p className="text-xs text-gray-600 line-clamp-2">
                      {example.text.substring(0, 80)}...
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Generation Controls */}
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <div className="flex flex-col md:flex-row gap-6 mb-6">
                {/* Category Selection */}
                <div className="flex-1">
                  <label className="block text-sm font-semibold text-gray-900 mb-3">
                    Category
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {categories.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`p-3 rounded-lg border transition text-left ${
                          selectedCategory === cat.id
                            ? "border-black bg-black text-white"
                            : "border-gray-300 hover:border-gray-400"
                        }`}
                      >
                        <div className="text-sm font-medium mb-1">
                          {cat.name}
                        </div>
                        <p className="text-xs opacity-75">{cat.description}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Count Selection */}
                <div className="w-full md:w-48">
                  <label className="block text-sm font-semibold text-gray-900 mb-3">
                    Number of Cards
                  </label>
                  <div className="relative">
                    <select
                      value={count}
                      onChange={(e) => setCount(parseInt(e.target.value))}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent appearance-none"
                    >
                      {[3, 5, 8, 10].map((num) => (
                        <option key={num} value={num}>
                          {num} cards
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* Generate Button */}
              <button
                onClick={handleGenerate}
                disabled={generating || !text.trim()}
                className="w-full px-6 py-4 bg-black text-white rounded-xl hover:bg-gray-900 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
              >
                {generating ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-5 h-5" />
                    <span className="font-semibold">Generate Flashcards</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right Column: Generated Cards */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              {/* Results Header */}
              <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <Sparkles className="w-5 h-5" />
                    Generated Flashcards
                  </h3>
                  <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-sm">
                    {flashcards.length} cards
                  </span>
                </div>

                {flashcards.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <button
                        onClick={handleSelectAll}
                        className="text-sm text-gray-600 hover:text-black"
                      >
                        {selectedCards.length === flashcards.length
                          ? "Deselect all"
                          : "Select all"}
                      </button>
                      <span className="text-sm text-gray-600">
                        {selectedCards.length} selected
                      </span>
                    </div>

                    <button
                      onClick={handleSaveSelected}
                      disabled={saving || selectedCards.length === 0}
                      className="w-full px-4 py-3 bg-black text-white rounded-lg hover:bg-gray-900 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {saving ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Saving...</span>
                        </>
                      ) : (
                        <>
                          <Download className="w-4 h-4" />
                          <span>Save Selected ({selectedCards.length})</span>
                        </>
                      )}
                    </button>
                  </div>
                )}

                {flashcards.length === 0 && !generating && !error && (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                      <Brain className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-gray-600">
                      Generated flashcards will appear here
                    </p>
                  </div>
                )}
              </div>

              {/* Generated Cards List */}
              {flashcards.length > 0 && (
                <div className="space-y-4 max-h-[calc(100vh-300px)] overflow-y-auto pr-2">
                  {flashcards.map((card, index) => (
                    <div
                      key={index}
                      onClick={() => handleSelectCard(index)}
                      className={`bg-white border rounded-lg p-4 cursor-pointer transition ${
                        selectedCards.includes(index)
                          ? "border-black bg-black text-white"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-6 h-6 rounded flex items-center justify-center ${
                              selectedCards.includes(index)
                                ? "bg-white/20"
                                : "bg-gray-100"
                            }`}
                          >
                            {selectedCards.includes(index) ? "✓" : index + 1}
                          </div>
                          {card.difficulty && (
                            <span
                              className={`text-xs font-medium px-2 py-1 rounded ${
                                selectedCards.includes(index)
                                  ? "bg-white/20"
                                  : card.difficulty === "easy"
                                  ? "bg-green-50 text-green-700"
                                  : card.difficulty === "medium"
                                  ? "bg-yellow-50 text-yellow-700"
                                  : "bg-red-50 text-red-700"
                              }`}
                            >
                              {card.difficulty}
                            </span>
                          )}
                        </div>
                      </div>

                      <h4
                        className={`font-medium mb-2 line-clamp-2 ${
                          selectedCards.includes(index)
                            ? "text-white"
                            : "text-gray-900"
                        }`}
                      >
                        {card.question || "Question"}
                      </h4>
                      <p
                        className={`text-sm mb-3 line-clamp-3 ${
                          selectedCards.includes(index)
                            ? "text-gray-300"
                            : "text-gray-600"
                        }`}
                      >
                        {card.answer || "Answer"}
                      </p>

                      {card.tags && card.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {card.tags.slice(0, 2).map((tag, tagIndex) => (
                            <span
                              key={tagIndex}
                              className={`text-xs px-2 py-1 rounded ${
                                selectedCards.includes(index)
                                  ? "bg-white/20"
                                  : "bg-gray-100 text-gray-700"
                              }`}
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {generating && (
                <div className="bg-white border border-gray-200 rounded-xl p-8 text-center">
                  <div className="w-16 h-16 mx-auto mb-4 relative">
                    <div className="absolute inset-0 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Sparkles className="w-8 h-8 text-black" />
                    </div>
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-2">
                    AI is Working
                  </h4>
                  <p className="text-gray-600 text-sm">
                    Analyzing text and generating flashcards...
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Tips Section */}
        <div className="mt-12 bg-white border border-gray-200 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <BookOpen className="w-5 h-5" />
            Tips for Best Results
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-3">
              <div className="text-sm font-medium text-gray-900 mb-1">
                Use Complete Sentences
              </div>
              <p className="text-xs text-gray-600">
                Provide clear, complete sentences for better flashcard
                generation.
              </p>
            </div>
            <div className="p-3">
              <div className="text-sm font-medium text-gray-900 mb-1">
                Technical Content Works Best
              </div>
              <p className="text-xs text-gray-600">
                The AI is optimized for programming, algorithms, and technical
                topics.
              </p>
            </div>
            <div className="p-3">
              <div className="text-sm font-medium text-gray-900 mb-1">
                Select Appropriate Category
              </div>
              <p className="text-xs text-gray-600">
                Choose the right category (Web Dev, JavaScript, etc.) for
                accurate results.
              </p>
            </div>
            <div className="p-3">
              <div className="text-sm font-medium text-gray-900 mb-1">
                Review & Edit
              </div>
              <p className="text-xs text-gray-600">
                AI-generated cards are a starting point. Edit them for
                personalized learning.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
