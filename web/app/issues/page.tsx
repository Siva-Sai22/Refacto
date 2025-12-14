"use client";

import Link from 'next/link';
import Navbar from '../components/Navbar';
import { useState, useEffect } from 'react';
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
            <div className="flex flex-col items-center justify-center py-16">
                <div className="spinner mb-4" style={{ width: '2rem', height: '2rem' }}></div>
                <p className="text-[var(--muted)]">Loading your issues...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="glass-card p-8 text-center">
                <div className="text-4xl mb-4">⚠️</div>
                <p className="error-text text-lg">{error}</p>
            </div>
        );
    }

    if (issues.length === 0) {
        return (
            <div className="glass-card p-12 text-center max-w-md mx-auto">
                <div className="text-6xl mb-6">📋</div>
                <h3 className="text-xl font-semibold mb-2">No Issues Yet</h3>
                <p className="text-[var(--muted)] mb-6">
                    Run your first audit to create GitHub issues automatically.
                </p>
                <Link href="/" className="btn-primary inline-flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Start New Audit
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* Stats */}
            <div className="glass-card p-4 mb-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg flex items-center justify-center text-white" style={{ background: 'var(--primary-gradient)' }}>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <div>
                            <p className="font-semibold">{issues.length} Issue{issues.length !== 1 ? 's' : ''}</p>
                            <p className="text-sm text-[var(--muted)]">Created from your audits</p>
                        </div>
                    </div>
                    <Link href="/" className="btn-secondary flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        New Audit
                    </Link>
                </div>
            </div>

            {/* Issues List */}
            {issues.map((issue) => {
                const repoName = issue.owner_repo.split('/')[1] || issue.owner_repo;
                return (
                    <div key={issue.id} className="issue-card">
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="badge">
                                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 16 16">
                                            <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.012 8.012 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
                                        </svg>
                                        {repoName}
                                    </span>
                                </div>
                                <p className="font-medium truncate">{issue.owner_repo}</p>
                                <p className="text-sm text-[var(--muted)] mt-1">
                                    Created {new Date(issue.created_at).toLocaleDateString('en-US', {
                                        year: 'numeric',
                                        month: 'short',
                                        day: 'numeric'
                                    })}
                                </p>
                            </div>
                            <a
                                href={issue.issue_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-primary flex items-center gap-2"
                                style={{ width: 'auto', padding: '0.5rem 1rem' }}
                            >
                                View Issue
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                </svg>
                            </a>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

export default function IssuesPage() {
    return (
        <ProtectedRoute>
            <div className="gradient-bg min-h-screen flex flex-col">
                <Navbar />

                <main className="flex-1 relative z-10">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                        {/* Header */}
                        <div className="mb-8">
                            <h1 className="text-3xl font-bold mb-2">Your Issues</h1>
                            <p className="text-[var(--muted)]">
                                Track GitHub issues created from your code audits
                            </p>
                        </div>

                        <IssuesContent />
                    </div>
                </main>
            </div>
        </ProtectedRoute>
    );
}
