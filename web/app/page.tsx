"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "./components/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

function AuditForm() {
  const [repoUrl, setRepoUrl] = useState("");
  const [targetPath, setTargetPath] = useState("");
  const [userPrompt, setUserPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const { token, user } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/audit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({
          repoUrl,
          targetPath,
          userPrompt: userPrompt.trim() || undefined,
          userId: user?.id
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const modeText = userPrompt.trim() ? "AI-assisted refactoring" : "Static analysis";
        setMessage(`${modeText} started successfully!`);
        console.log("Audit started:", data);
      } else {
        const errorData = await response.json();
        setMessage(`Error: ${errorData.error || "Failed to start audit"}`);
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      setMessage("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
      <div>
        <label htmlFor="repoUrl" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
          Repo URL
        </label>
        <input
          type="url"
          id="repoUrl"
          value={repoUrl}
          onChange={(e) => setRepoUrl(e.target.value)}
          placeholder="https://github.com/username/repo"
          required
          className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-zinc-800 dark:text-white"
        />
      </div>
      <div>
        <label htmlFor="targetPath" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
          Target Path
        </label>
        <input
          type="text"
          id="targetPath"
          value={targetPath}
          onChange={(e) => setTargetPath(e.target.value)}
          placeholder="/src/components"
          required
          className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-zinc-800 dark:text-white"
        />
      </div>
      <div>
        <label htmlFor="userPrompt" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
          AI Prompt <span className="text-zinc-500 dark:text-zinc-400 font-normal">(optional)</span>
        </label>
        <textarea
          id="userPrompt"
          value={userPrompt}
          onChange={(e) => setUserPrompt(e.target.value)}
          placeholder="e.g., Convert this JS file to TypeScript, Add error handling, Optimize performance..."
          rows={3}
          className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-zinc-800 dark:text-white resize-none"
        />
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          Leave empty for static analysis, or describe what you want to do with the file.
        </p>
      </div>
      <button
        type="submit"
        disabled={loading}
        className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? "Starting..." : userPrompt.trim() ? "🤖 Start AI Analysis" : "🔍 Start Static Analysis"}
      </button>
      {message && (
        <div className={`text-sm ${message.startsWith("Error") ? "text-red-600" : "text-green-600"}`}>
          {message}
        </div>
      )}
    </form>
  );
}

export default function Home() {
  const { user, logout } = useAuth();

  return (
    <ProtectedRoute>
      <div className="flex min-h-screen flex-col bg-zinc-50 font-sans dark:bg-black">
        {/* Header */}
        <header className="border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
          <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
            <h1 className="text-xl font-bold text-black dark:text-white">RefactorRL</h1>
            <div className="flex items-center gap-4">
              <span className="text-sm text-zinc-600 dark:text-zinc-400">{user?.email}</span>
              <Link href="/issues" className="text-sm text-blue-600 hover:text-blue-500">
                My Issues
              </Link>
              <button
                onClick={logout}
                className="text-sm text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white"
              >
                Logout
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 flex items-center justify-center p-8">
          <div className="w-full max-w-md p-8 bg-white dark:bg-zinc-900 rounded-lg shadow-md">
            <h2 className="text-2xl font-bold mb-6 text-black dark:text-white text-center">Code Audit</h2>
            <AuditForm />
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}
