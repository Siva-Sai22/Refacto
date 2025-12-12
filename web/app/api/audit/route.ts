import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { repoUrl, targetPath } = body;

    if (!repoUrl || !targetPath) {
      return NextResponse.json(
        { error: 'Missing repoUrl or targetPath' },
        { status: 400 }
      );
    }

    const kestraUrl = process.env.KESTRA_API_URL;

    if (!kestraUrl) {
      console.error('KESTRA_API_URL is not defined');
      return NextResponse.json(
        { error: 'Server configuration error' },
        { status: 500 }
      );
    }

    // Assuming Kestra expects a POST request to trigger a flow execution
    // Adjust the payload structure based on your Kestra flow definition
    const response = await fetch(kestraUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        repoUrl,
        targetPath,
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

    const data = await response.json();
    return NextResponse.json(data);

  } catch (error) {
    console.error('Error in /api/audit:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
