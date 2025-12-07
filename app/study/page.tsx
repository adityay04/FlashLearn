// app/study/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import api from "../lib/api";
import Breadcrumb from "../components/Breadcrumb";

import {
  CheckCircle,
  XCircle,
  RotateCw,
  Brain,
  TrendingUp,
  Timer,
  Target,
  ChevronRight,
} from "lucide-react";

interface StudyCard {
  _id: string;
  question: string;
  answer: string;
  difficulty: "easy" | "medium" | "hard";
  tags: string[];
  nextReview: string;
  interval: number;
  repetitions: number;
  easeFactor: number;
}

export default function StudyPage() {
  const router = useRouter();
  const [cards, setCards] = useState<StudyCard[]>([]);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showAnswer, setShowAnswer] = useState(false);
  const [sessionStats, setSessionStats] = useState({
    reviewed: 0,
    correct: 0,
    incorrect: 0,
    timeSpent: 0,
    streak: 0,
  });
  const [sessionStarted, setSessionStarted] = useState(false);
  const [startTime, setStartTime] = useState<Date | null>(null);

  useEffect(() => {
    fetchDueCards();

    // Start timer when session starts
    let timer: NodeJS.Timeout;
    if (sessionStarted && startTime) {
      timer = setInterval(() => {
        setSessionStats((prev) => ({
          ...prev,
          timeSpent: Math.floor((Date.now() - startTime.getTime()) / 1000),
        }));
      }, 1000);
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [sessionStarted, startTime]);

  const fetchDueCards = async () => {
    try {
      setLoading(true);
      const response = await api.get("/flashcards/due");

      let dueCards: StudyCard[] = [];
      if (Array.isArray(response.data)) {
        dueCards = response.data;
      } else if (response.data?.cards) {
        dueCards = response.data.cards;
      }

      setCards(dueCards);
    } catch (error) {
      console.error("Error fetching due cards:", error);
    } finally {
      setLoading(false);
    }
  };

  const startSession = () => {
    setSessionStarted(true);
    setStartTime(new Date());
    setSessionStats({
      reviewed: 0,
      correct: 0,
      incorrect: 0,
      timeSpent: 0,
      streak: 0,
    });
  };

  const submitReview = async (rating: number) => {
    if (cards.length === 0 || currentCardIndex >= cards.length) return;

    const currentCard = cards[currentCardIndex];
    const isCorrect = rating >= 3;

    try {
      // Submit review to backend
      await api.post(`/flashcards/${currentCard._id}/review`, { rating });

      // Update session stats
      setSessionStats((prev) => ({
        ...prev,
        reviewed: prev.reviewed + 1,
        correct: isCorrect ? prev.correct + 1 : prev.correct,
        incorrect: !isCorrect ? prev.incorrect + 1 : prev.incorrect,
        streak: isCorrect ? prev.streak + 1 : 0,
      }));

      // Move to next card
      if (currentCardIndex < cards.length - 1) {
        setCurrentCardIndex((prev) => prev + 1);
        setShowAnswer(false);
      } else {
        // Session completed
        setSessionStarted(false);
      }
    } catch (error) {
      console.error("Error submitting review:", error);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-2 border-black border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading study session...</p>
        </div>
      </div>
    );
  }

  const currentCard = cards[currentCardIndex];
  const progress =
    cards.length > 0 ? ((currentCardIndex + 1) / cards.length) * 100 : 0;

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-12">
      <div className="container mx-auto px-6 max-w-4xl">
        {/* Breadcrumb */}
        <Breadcrumb />

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Study Session
          </h1>
          <p className="text-gray-600">
            {cards.length > 0
              ? `${cards.length} cards due for review`
              : "No cards due for review. Great work!"}
          </p>
        </div>

        {/* Session Stats Bar */}
        {sessionStarted && (
          <div className="mb-8 bg-white border border-gray-200 rounded-xl p-6">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">
                  {sessionStats.reviewed}
                </div>
                <p className="text-sm text-gray-600">Reviewed</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {sessionStats.correct}
                </div>
                <p className="text-sm text-gray-600">Correct</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">
                  {sessionStats.incorrect}
                </div>
                <p className="text-sm text-gray-600">Incorrect</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">
                  {formatTime(sessionStats.timeSpent)}
                </div>
                <p className="text-sm text-gray-600">Time</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {sessionStats.streak}
                </div>
                <p className="text-sm text-gray-600">Streak</p>
              </div>
            </div>
          </div>
        )}

        {/* Main Study Area */}
        <div className="bg-white border border-gray-200 rounded-xl p-8 mb-8">
          {!sessionStarted ? (
            <div className="text-center py-12">
              {cards.length > 0 ? (
                <>
                  <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-black flex items-center justify-center">
                    <Brain className="w-10 h-10 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-3">
                    Ready to Study?
                  </h2>
                  <p className="text-gray-600 mb-8 max-w-md mx-auto">
                    You have{" "}
                    <span className="font-semibold">{cards.length}</span> cards
                    due for review. This session uses spaced repetition to
                    optimize your memory retention.
                  </p>
                  <button
                    onClick={startSession}
                    className="px-8 py-3 bg-black text-white rounded-lg hover:bg-gray-900 transition text-lg"
                  >
                    Start Session
                  </button>
                </>
              ) : (
                <>
                  <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-green-100 flex items-center justify-center">
                    <CheckCircle className="w-10 h-10 text-green-600" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-3">
                    All Caught Up!
                  </h2>
                  <p className="text-gray-600 mb-8 max-w-md mx-auto">
                    No cards due for review. Check back later or create new
                    flashcards to study.
                  </p>
                  <button
                    onClick={() => router.push("/dashboard")}
                    className="px-8 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                  >
                    Back to Dashboard
                  </button>
                </>
              )}
            </div>
          ) : currentCard ? (
            <div>
              {/* Progress Bar */}
              <div className="mb-8">
                <div className="flex justify-between text-sm text-gray-600 mb-2">
                  <span>
                    Card {currentCardIndex + 1} of {cards.length}
                  </span>
                  <span>{Math.round(progress)}%</span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-black transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              {/* Card */}
              <div className="mb-8">
                <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-3 py-1 rounded text-sm font-medium ${
                        currentCard.difficulty === "easy"
                          ? "bg-green-50 text-green-700"
                          : currentCard.difficulty === "medium"
                          ? "bg-yellow-50 text-yellow-700"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      {currentCard.difficulty}
                    </span>
                    <span className="text-sm text-gray-500">
                      Interval: {currentCard.interval} days
                    </span>
                  </div>

                  <button
                    onClick={() => setShowAnswer(!showAnswer)}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition flex items-center gap-2"
                  >
                    <RotateCw className="w-4 h-4" />
                    {showAnswer ? "Show Question" : "Show Answer"}
                  </button>
                </div>

                <div className="text-center py-8">
                  {!showAnswer ? (
                    <>
                      <div className="text-sm font-medium text-gray-500 mb-4">
                        QUESTION
                      </div>
                      <h3 className="text-2xl font-semibold text-gray-900 leading-relaxed">
                        {currentCard.question}
                      </h3>
                    </>
                  ) : (
                    <>
                      <div className="text-sm font-medium text-gray-500 mb-4">
                        ANSWER
                      </div>
                      <p className="text-xl text-gray-900 leading-relaxed">
                        {currentCard.answer}
                      </p>
                    </>
                  )}
                </div>

                {/* Tags */}
                <div className="flex gap-2 justify-center mb-8">
                  {currentCard.tags?.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 bg-gray-100 text-gray-700 rounded text-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Review Buttons */}
                {showAnswer && (
                  <div className="pt-8 border-t border-gray-200">
                    <div className="text-center mb-6">
                      <div className="text-sm font-medium text-gray-500 mb-4">
                        How well did you remember this?
                      </div>
                      <div className="flex flex-wrap justify-center gap-3">
                        {[
                          {
                            rating: 1,
                            label: "Forgot",
                            color: "bg-red-100 text-red-700 hover:bg-red-200",
                          },
                          {
                            rating: 2,
                            label: "Hard",
                            color:
                              "bg-orange-100 text-orange-700 hover:bg-orange-200",
                          },
                          {
                            rating: 3,
                            label: "Good",
                            color:
                              "bg-yellow-100 text-yellow-700 hover:bg-yellow-200",
                          },
                          {
                            rating: 4,
                            label: "Easy",
                            color:
                              "bg-green-100 text-green-700 hover:bg-green-200",
                          },
                          {
                            rating: 5,
                            label: "Perfect",
                            color:
                              "bg-blue-100 text-blue-700 hover:bg-blue-200",
                          },
                        ].map(({ rating, label, color }) => (
                          <button
                            key={rating}
                            onClick={() => submitReview(rating)}
                            className={`px-6 py-3 rounded-lg transition ${color} font-medium`}
                          >
                            {rating} - {label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-black flex items-center justify-center">
                <Target className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3">
                Session Complete!
              </h2>
              <p className="text-gray-600 mb-8">
                Great work! You reviewed all {cards.length} cards.
              </p>
              <div className="flex gap-4 justify-center">
                <button
                  onClick={startSession}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  Review Again
                </button>
                <button
                  onClick={() => router.push("/dashboard")}
                  className="px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-900 transition"
                >
                  Back to Dashboard
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Study Tips */}
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Study Tips
          </h3>
          <ul className="space-y-3 text-gray-600">
            <li className="flex items-start gap-2">
              <ChevronRight className="w-4 h-4 text-gray-400 mt-1" />
              <span>Review cards daily for optimal retention</span>
            </li>
            <li className="flex items-start gap-2">
              <ChevronRight className="w-4 h-4 text-gray-400 mt-1" />
              <span>
                Be honest with your self-assessment - it helps the algorithm
              </span>
            </li>
            <li className="flex items-start gap-2">
              <ChevronRight className="w-4 h-4 text-gray-400 mt-1" />
              <span>
                Shorter, frequent sessions are more effective than long ones
              </span>
            </li>
            <li className="flex items-start gap-2">
              <ChevronRight className="w-4 h-4 text-gray-400 mt-1" />
              <span>
                Focus on cards you rated 1-2 (they'll appear more frequently)
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
