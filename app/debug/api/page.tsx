// app/debug/api/page.tsx
"use client";

import { useState } from "react";
import api from "D:\Web Development\flashlearn\frontend\app\lib\api.ts";

export default function ApiDebug() {
  const [response, setResponse] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [endpoint, setEndpoint] = useState("/flashcards");

  const testEndpoint = async () => {
    setLoading(true);
    try {
      const res = await api.get(endpoint);
      setResponse(res.data);
    } catch (error: any) {
      setResponse({
        error: true,
        message: error.message,
        response: error.response?.data
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">API Debugger</h1>
      
      <div className="mb-6">
        <div className="flex gap-2 mb-4">
          <input
            type="text"
            value={endpoint}
            onChange={(e) => setEndpoint(e.target.value)}
            className="flex-1 px-4 py-2 border rounded"
            placeholder="/flashcards"
          />
          <button
            onClick={testEndpoint}
            disabled={loading}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            {loading ? "Testing..." : "Test Endpoint"}
          </button>
        </div>
        
        <div className="space-x-4">
          <button 
            onClick={() => setEndpoint("/flashcards")}
            className="text-sm text-blue-600"
          >
            /flashcards
          </button>
          <button 
            onClick={() => setEndpoint("/health")}
            className="text-sm text-blue-600"
          >
            /health
          </button>
          <button 
            onClick={() => setEndpoint("/api/auth")}
            className="text-sm text-blue-600"
          >
            /api/auth
          </button>
        </div>
      </div>

      {response && (
        <div className="border rounded p-4 bg-gray-50">
          <h3 className="font-bold mb-2">Response:</h3>
          <pre className="text-sm overflow-auto max-h-96">
            {JSON.stringify(response, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}