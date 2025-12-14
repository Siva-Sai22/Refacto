import { NextResponse } from 'next/server';
import { query } from '@/database/db';

/**
 * Webhook endpoint for Kestra to call after an issue is created.
 * This stores the issue URL and triggers the Cline agent.
 * 
 * Expected payload from Kestra:
 * {
 *   owner_repo: string,   // e.g., "owner/repo"
 *   issueUrl: string,     // GitHub issue URL
 *   userId?: number       // optional user ID for linking
 * }
 */
export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { owner_repo, issueUrl, userId, issueNumber } = body;

        if (!owner_repo) {
            return NextResponse.json(
                { error: 'Missing owner/repo in request body' },
                { status: 400 }
            );
        }

        console.log(`[Webhook] Received trigger from Kestra for ${owner_repo}`);

        // Store the issue in the database if userId is provided
        if (userId && issueUrl) {
            try {
                await query(
                    'INSERT INTO issues (user_id, owner_repo, issue_url) VALUES ($1, $2, $3)',
                    [userId, owner_repo, issueUrl]
                );
                console.log(`[Webhook] Stored issue for user ${userId}: ${issueUrl}`);
            } catch (dbError) {
                console.error('[Webhook] Error storing issue:', dbError);
                // Don't fail the whole request if database insert fails
            }
        }

        if (issueNumber) {
            console.log(`[Webhook] Issue number: ${issueNumber}`);
        }

        const agentWebhookUrl = process.env.AGENT_WEBHOOK_URL || 'http://localhost:3001';

        // Call the agent webhook server to trigger Cline
        const response = await fetch(`${agentWebhookUrl}/trigger`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                owner_repo
            }),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
            console.error('[Webhook] Agent webhook error:', errorData);
            return NextResponse.json(
                { error: 'Failed to trigger agent', details: errorData },
                { status: response.status }
            );
        }

        const data = await response.json();
        console.log(`[Webhook] Agent accepted task:`, data);

        return NextResponse.json({
            success: true,
            message: 'Agent triggered successfully',
            issueStored: !!(userId && issueUrl),
            agentResponse: data,
        });

    } catch (error) {
        console.error('[Webhook] Error processing request:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * GET endpoint for health check / verification
 */
export async function GET() {
    return NextResponse.json({
        status: 'ok',
        endpoint: '/api/webhook',
        description: 'Webhook endpoint for Kestra to trigger Cline agent',
    });
}
