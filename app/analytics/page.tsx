// app/analytics/page.tsx
"use client";

import { useState, useEffect } from "react";
import api from "../lib/api";
import Breadcrumb from "../components/Breadcrumb";

import {
  TrendingUp,
  Calendar,
  BarChart3,
  Target,
  Clock,
  Award,
  Brain,
  ChevronRight,
} from "lucide-react";

interface AnalyticsData {
  overview: {
    totalCards: number;
    dueCards: number;
    masteredCards: number;
    reviewProgress: number;
  };
  performance: {
    avgSuccessRate: number;
    difficultyStats: {
      easy: { count: number; avgSuccess: number };
      medium: { count: number; avgSuccess: number };
      hard: { count: number; avgSuccess: number };
    };
  };
  recentActivity: {
    recentReviews: number;
    lastReviewed: string | null;
  };
}

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<"7d" | "30d" | "90d" | "all">(
    "30d"
  );

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await api.get("/flashcards/stats");
      setAnalytics(response.data);
    } catch (error) {
      console.error("Error fetching analytics:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !analytics) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-2 border-black border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading analytics...</p>
        </div>
      </div>
    );
  }

  const { overview, performance, recentActivity } = analytics;

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-12">
      <div className="container mx-auto px-6">
        {/* Breadcrumb */}
        <Breadcrumb />

        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Analytics
              </h1>
              <p className="text-gray-600">
                Track your learning progress and performance
              </p>
            </div>

            <div className="flex gap-2">
              {(["7d", "30d", "90d", "all"] as const).map((range) => (
                <button
                  key={range}
                  onClick={() => setTimeRange(range)}
                  className={`px-3 py-1.5 rounded-lg text-sm transition ${
                    timeRange === range
                      ? "bg-black text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {range}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                <Brain className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">
                  {overview.totalCards}
                </div>
                <p className="text-sm text-gray-600">Total Cards</p>
              </div>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500 transition-all duration-300"
                style={{ width: "100%" }}
              />
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-yellow-50 flex items-center justify-center">
                <Clock className="w-5 h-5 text-yellow-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">
                  {overview.dueCards}
                </div>
                <p className="text-sm text-gray-600">Due Today</p>
              </div>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-yellow-500 transition-all duration-300"
                style={{
                  width: `${
                    (overview.dueCards / Math.max(overview.totalCards, 1)) * 100
                  }%`,
                }}
              />
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
                <Target className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">
                  {overview.masteredCards}
                </div>
                <p className="text-sm text-gray-600">Mastered</p>
              </div>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-green-500 transition-all duration-300"
                style={{
                  width: `${
                    (overview.masteredCards /
                      Math.max(overview.totalCards, 1)) *
                    100
                  }%`,
                }}
              />
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">
                  {overview.reviewProgress}%
                </div>
                <p className="text-sm text-gray-600">Review Progress</p>
              </div>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-purple-500 transition-all duration-300"
                style={{ width: `${overview.reviewProgress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Performance Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Difficulty Breakdown */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Difficulty Distribution
            </h3>

            <div className="space-y-4">
              {Object.entries(performance.difficultyStats).map(
                ([difficulty, stats]) => (
                  <div key={difficulty}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="capitalize font-medium text-gray-700">
                        {difficulty}
                      </span>
                      <span className="text-gray-600">
                        {stats.count} cards (
                        {Math.round((stats.count / overview.totalCards) * 100)}
                        %)
                      </span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          difficulty === "easy"
                            ? "bg-green-500"
                            : difficulty === "medium"
                            ? "bg-yellow-500"
                            : "bg-red-500"
                        }`}
                        style={{
                          width: `${
                            (stats.count / Math.max(overview.totalCards, 1)) *
                            100
                          }%`,
                        }}
                      />
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      Success rate: {Math.round(stats.avgSuccess || 0)}%
                    </div>
                  </div>
                )
              )}
            </div>
          </div>

          {/* Overall Performance */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
              <Award className="w-5 h-5" />
              Performance Overview
            </h3>

            <div className="space-y-6">
              <div className="text-center">
                <div className="text-4xl font-bold text-gray-900 mb-2">
                  {Math.round(performance.avgSuccessRate)}%
                </div>
                <p className="text-gray-600">Average Success Rate</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-gray-900 mb-1">
                    {recentActivity.recentReviews}
                  </div>
                  <p className="text-sm text-gray-600">Recent Reviews</p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-gray-900 mb-1">
                    {overview.totalCards > 0
                      ? Math.round(overview.totalCards / 7)
                      : 0}
                  </div>
                  <p className="text-sm text-gray-600">Cards/Day</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Recent Activity
          </h3>

          <div className="space-y-4">
            <div className="flex items-center justify-between py-3 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                  <Brain className="w-4 h-4 text-gray-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Study Session</p>
                  <p className="text-sm text-gray-600">
                    Completed {recentActivity.recentReviews} reviews
                  </p>
                </div>
              </div>
              <div className="text-sm text-gray-500">
                {recentActivity.lastReviewed
                  ? new Date(recentActivity.lastReviewed).toLocaleDateString()
                  : "No recent activity"}
              </div>
            </div>

            {/* Mock activity items */}
            {[
              {
                title: "Created 3 new flashcards",
                time: "2 days ago",
                icon: "✏️",
              },
              {
                title: "Achieved 7-day streak",
                time: "1 week ago",
                icon: "🔥",
              },
              {
                title: "Mastered JavaScript category",
                time: "2 weeks ago",
                icon: "🎯",
              },
            ].map((activity, index) => (
              <div
                key={index}
                className="flex items-center justify-between py-3 border-b border-gray-100"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                    <span className="text-lg">{activity.icon}</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">
                      {activity.title}
                    </p>
                    <p className="text-sm text-gray-600">{activity.time}</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </div>
            ))}
          </div>
        </div>

        {/* Tips Section */}
        <div className="mt-8 p-6 bg-black text-white rounded-xl">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-2">
                Tips for Better Results
              </h3>
              <ul className="space-y-2 text-gray-300">
                <li className="flex items-start gap-2">
                  <ChevronRight className="w-4 h-4 mt-1 flex-shrink-0" />
                  <span>Review cards daily to maintain consistency</span>
                </li>
                <li className="flex items-start gap-2">
                  <ChevronRight className="w-4 h-4 mt-1 flex-shrink-0" />
                  <span>Focus on cards with lower success rates</span>
                </li>
                <li className="flex items-start gap-2">
                  <ChevronRight className="w-4 h-4 mt-1 flex-shrink-0" />
                  <span>Create cards for your weakest areas</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
