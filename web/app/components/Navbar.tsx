"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "./AuthContext";

export default function Navbar() {
    const { user, logout } = useAuth();
    const pathname = usePathname();

    return (
        <nav className="navbar">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-3 items-center h-16">
                    {/* Logo */}
                    <Link href="/" className="brand justify-self-start">
                        Refacto
                    </Link>

                    {/* Navigation Links */}
                    <div className="flex items-center justify-center gap-2">
                        <Link
                            href="/"
                            className={`nav-link ${pathname === "/" ? "active" : ""}`}
                        >
                            <span className="flex items-center gap-2">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                                </svg>
                                Audit
                            </span>
                        </Link>
                        <Link
                            href="/issues"
                            className={`nav-link ${pathname === "/issues" ? "active" : ""}`}
                        >
                            <span className="flex items-center gap-2">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                Issues
                            </span>
                        </Link>
                    </div>

                    {/* User Menu */}
                    <div className="flex items-center gap-4 justify-self-end">
                        <span className="text-sm text-[var(--muted)] hidden sm:block">
                            {user?.email}
                        </span>
                        <button onClick={logout} className="btn-secondary">
                            Logout
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    );
}
