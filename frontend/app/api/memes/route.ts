import { NextRequest, NextResponse } from 'next/server';
import { getBackendUrl } from '@/lib/backendUrl';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const backendUrl = `${getBackendUrl()}/api/memes`;
    
    const response = await fetch(backendUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      cache: 'no-store',
      signal: AbortSignal.timeout(30000),
    });
    
    if (!response.ok) {
      throw new Error(`Backend responded with status: ${response.status}`);
    }
    
    const data = await response.json();
    
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error creating meme:', error);
    return NextResponse.json(
      { error: 'Failed to create meme', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
