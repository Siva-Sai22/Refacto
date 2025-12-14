import { NextResponse } from 'next/server';
import { extractToken, getUserFromToken } from '@/database/auth';
import { query } from '@/database/db';

interface Issue {
    id: number;
    owner_repo: string;
    issue_url: string;
    created_at: Date;
}

export async function GET(request: Request) {
    try {
        const authHeader = request.headers.get('Authorization');
        const token = extractToken(authHeader);

        if (!token) {
            return NextResponse.json(
                { error: 'No token provided' },
                { status: 401 }
            );
        }

        const user = await getUserFromToken(token);
        if (!user) {
            return NextResponse.json(
                { error: 'Invalid or expired token' },
                { status: 401 }
            );
        }

        // Fetch all issues for this user
        const issues = await query<Issue>(
            'SELECT id, owner_repo, issue_url, created_at FROM issues WHERE user_id = $1 ORDER BY created_at DESC',
            [user.id]
        );

        return NextResponse.json({ issues });
    } catch (error) {
        console.error('[Issues] Error fetching issues:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
