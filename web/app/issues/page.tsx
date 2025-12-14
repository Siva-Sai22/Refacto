"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '../components/AuthContext';
import ProtectedRoute from '../components/ProtectedRoute';

interface Issue {
    id: number;
    owner_repo: string;
    issue_url: string;
    created_at: string;
}

function IssuesContent() {
    const [issues, setIssues] = useState<Issue[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { token } = useAuth();

    useEffect(() => {
        const fetchIssues = async () => {
            try {
                const response = await fetch('/api/issues', {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                if (response.ok) {
                    const data = await response.json();
                    setIssues(data.issues);
                } else {
                    setError('Failed to load issues');
                }
            } catch (err) {
                console.error('Error fetching issues:', err);
                setError('An error occurred');
            } finally {
                setLoading(false);
            }
        };

        if (token) {
            fetchIssues();
        }
    }, [token]);

    if (loading) {
        return (
            <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-red-600 text-center py-8">{error}</div>
        );
    }

    if (issues.length === 0) {
        return (
            <div className="text-center py-8 text-zinc-500 dark:text-zinc-400">
                <p className="text-lg mb-2">No issues created yet</p>
                <p className="text-sm">Run an audit to create your first GitHub issue!</p>
                <Link href="/" className="inline-block mt-4 text-blue-600 hover:text-blue-500">
                    ← Go to Audit
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {issues.map((issue) => (
                <div
                    key={issue.id}
                    className="p-4 border border-zinc-200 dark:border-zinc-700 rounded-lg hover:border-blue-500 transition-colors"
                >
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="font-medium text-black dark:text-white">{issue.owner_repo}</p>
                            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                                Created {new Date(issue.created_at).toLocaleDateString()}
                            </p>
                        </div>
                        <a
                            href={issue.issue_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                        >
                            View Issue
                        </a>
                    </div>
                </div>
            ))}
        </div>
    );
}

export default function IssuesPage() {
    const { user, logout } = useAuth();

    return (
        <ProtectedRoute>
            <div className="flex min-h-screen flex-col bg-zinc-50 font-sans dark:bg-black">
                {/* Header */}
                <header className="border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                    <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
                        <h1 className="text-xl font-bold text-black dark:text-white">My Issues</h1>
                        <div className="flex items-center gap-4">
                            <span className="text-sm text-zinc-600 dark:text-zinc-400">{user?.email}</span>
                            <Link href="/" className="text-sm text-blue-600 hover:text-blue-500">
                                Audit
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
                <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
                    <IssuesContent />
                </main>
            </div>
        </ProtectedRoute>
    );
}
