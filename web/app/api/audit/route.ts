import { NextResponse } from 'next/server';
import { extractToken, verifyToken } from '@/database/auth';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { repoUrl, targetPath, userPrompt, userId } = body;

    if (!repoUrl || !targetPath) {
      return NextResponse.json(
        { error: 'Missing repoUrl or targetPath' },
        { status: 400 }
      );
    }

    // Optionally verify token if provided
    const authHeader = request.headers.get('Authorization');
    const token = extractToken(authHeader);
    let authenticatedUserId = userId;

    if (token) {
      const payload = verifyToken(token);
      if (payload) {
        authenticatedUserId = payload.userId;
      }
    }

    const kestraUrl = process.env.KESTRA_API_URL;

    if (!kestraUrl) {
      console.error('KESTRA_API_URL is not defined');
      return NextResponse.json(
        { error: 'Server configuration error' },
        { status: 500 }
      );
    }

    // Trigger Kestra flow with userId so it can be returned in webhook
    const response = await fetch(kestraUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        "repo_url": repoUrl,
        "file_path": targetPath,
        "user_prompt": userPrompt || "",
        "user_id": authenticatedUserId || null,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Kestra API error:', errorText);
      return NextResponse.json(
        { error: 'Failed to trigger audit' },
        { status: response.status }
      );
    }

    // Handle response - Kestra may return empty body or non-JSON
    const responseText = await response.text();
    let data = { success: true, message: 'Audit triggered successfully' };

    if (responseText) {
      try {
        data = JSON.parse(responseText);
      } catch {
        // Response is not JSON, use the text as message
        data = { success: true, message: responseText || 'Audit triggered' };
      }
    }

    return NextResponse.json(data);

  } catch (error) {
    console.error('Error in /api/audit:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
