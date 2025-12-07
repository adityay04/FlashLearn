// app/debug/page.tsx
"use client";

import { useState } from "react";
import api from "../lib/api";

export default function DebugPage() {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const testConnection = async () => {
    setLoading(true);
    setError("");
    
    try {
      const response = await api.get("/health");
      setResult(response.data);
    } catch (err: any) {
      setError(err.message);
      setResult(err.response || err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-8 bg-gray-100">
      <h1 className="text-2xl font-bold mb-6">API Debug Page</h1>
      
      <div className="mb-6">
        <p className="mb-2">API Base URL: {api.defaults.baseURL}</p>
        <button
          onClick={testConnection}
          disabled={loading}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          {loading ? "Testing..." : "Test API Connection"}
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-100 border border-red-300 rounded">
          <h3 className="font-bold text-red-700">Error:</h3>
          <pre className="mt-2 text-sm">{error}</pre>
        </div>
      )}

      {result && (
        <div className="p-4 bg-white border border-gray-300 rounded">
          <h3 className="font-bold mb-2">Response:</h3>
          <pre className="text-sm overflow-auto">
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      )}

      <div className="mt-8 p-4 bg-yellow-100 border border-yellow-300 rounded">
        <h3 className="font-bold mb-2">Troubleshooting Steps:</h3>
        <ol className="list-decimal pl-5 space-y-2">
          <li>Make sure your backend server is running on port 5000</li>
          <li>Check if the endpoint <code>POST /api/auth/signup</code> exists</li>
          <li>Verify CORS is configured on your backend</li>
          <li>Check browser console (F12) for more errors</li>
          <li>Try opening <a href="http://localhost:5000/api/health" className="text-blue-600 underline">http://localhost:5000/api/health</a> in your browser</li>
        </ol>
      </div>
    </div>
  );
}