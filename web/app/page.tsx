"use client";

import { useState } from "react";
import Navbar from "./components/Navbar";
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
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div>
        <label htmlFor="repoUrl" className="label">
          Repository URL
        </label>
        <input
          type="url"
          id="repoUrl"
          value={repoUrl}
          onChange={(e) => setRepoUrl(e.target.value)}
          placeholder="https://github.com/username/repo"
          required
          className="input-field"
        />
      </div>

      <div>
        <label htmlFor="targetPath" className="label">
          Target Path
        </label>
        <input
          type="text"
          id="targetPath"
          value={targetPath}
          onChange={(e) => setTargetPath(e.target.value)}
          placeholder="/src/components/Button.js"
          required
          className="input-field"
        />
      </div>

      <div>
        <label htmlFor="userPrompt" className="label">
          AI Prompt <span className="label-hint">(optional)</span>
        </label>
        <textarea
          id="userPrompt"
          value={userPrompt}
          onChange={(e) => setUserPrompt(e.target.value)}
          placeholder="e.g., Convert to TypeScript, Add error handling, Optimize performance..."
          rows={3}
          className="input-field resize-none"
        />
        <p className="mt-2 text-xs text-[var(--muted-foreground)]">
          Leave empty for static analysis, or describe what refactoring you want.
        </p>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="btn-primary mt-2"
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <span className="spinner" style={{ width: '1rem', height: '1rem', borderWidth: '2px' }}></span>
            Starting...
          </span>
        ) : userPrompt.trim() ? (
          <span className="flex items-center justify-center gap-2">
            <span>🤖</span>
            Start AI Analysis
          </span>
        ) : (
          <span className="flex items-center justify-center gap-2">
            <span>🔍</span>
            Start Static Analysis
          </span>
        )}
      </button>

      {message && (
        <div className={message.startsWith("Error") ? "error-text" : "success-text"}>
          {message}
        </div>
      )}
    </form>
  );
}

const features = [
  {
    icon: "🔍",
    title: "Smart Analysis",
    description: "Detect code smells, complexity issues, and style violations"
  },
  {
    icon: "🤖",
    title: "AI-Powered",
    description: "Use Gemini AI for intelligent refactoring suggestions"
  },
  {
    icon: "🔧",
    title: "Auto-Fix",
    description: "Automated PR creation with suggested improvements"
  }
];

export default function Home() {
  return (
    <ProtectedRoute>
      <div className="gradient-bg min-h-screen flex flex-col">
        <Navbar />

        <main className="flex-1 relative z-10">
          {/* Hero Section */}
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="text-center mb-12">
              <h1 className="text-4xl sm:text-5xl font-bold mb-4">
                <span className="brand">Refacto</span>
              </h1>
              <p className="text-lg text-[var(--muted)] max-w-2xl mx-auto">
                AI-powered code refactoring platform. Analyze your code, get intelligent suggestions,
                and automatically create pull requests with improvements.
              </p>
            </div>

            {/* Features */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
              {features.map((feature, index) => (
                <div key={index} className="feature-card">
                  <div className="feature-icon">
                    {feature.icon}
                  </div>
                  <h3 className="font-semibold mb-2">{feature.title}</h3>
                  <p className="text-sm text-[var(--muted)]">{feature.description}</p>
                </div>
              ))}
            </div>

            {/* Main Form Card */}
            <div className="max-w-xl mx-auto">
              <div className="glass-card p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-lg bg-[var(--primary-gradient)] flex items-center justify-center text-white">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold">Start New Audit</h2>
                    <p className="text-sm text-[var(--muted)]">Analyze a file in your repository</p>
                  </div>
                </div>
                <AuditForm />
              </div>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="relative z-10 border-t border-[var(--card-border)] py-6">
          <div className="max-w-6xl mx-auto px-4 text-center text-sm text-[var(--muted)]">
            Powered by Kestra, Gemini AI, and Cline
          </div>
        </footer>
      </div>
    </ProtectedRoute>
  );
}
