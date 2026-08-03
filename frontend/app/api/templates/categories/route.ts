import { NextResponse } from 'next/server';
import { getBackendUrl } from '@/lib/backendUrl';

export async function GET() {
  const backendUrl = `${getBackendUrl()}/api/templates/categories`;
  
  try {
    const response = await fetch(backendUrl, {
      signal: AbortSignal.timeout(10000),
    });
    
    if (!response.ok) {
      return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 503 });
    }
    
    return NextResponse.json(await response.json());
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}