import { NextRequest, NextResponse } from 'next/server';
import { getBackendUrl } from '@/lib/backendUrl';

export async function GET(request: NextRequest) {
  const backendBase = getBackendUrl();
  
  // Check if this is a categories request
  const url = request.nextUrl.toString();
  if (url.includes('/categories')) {
    const backendUrl = `${backendBase}/api/templates/categories`;
    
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
  try {
    const backendUrl = `${backendBase}/api/templates`;
    
const searchParams = request.nextUrl.searchParams.toString();
const fullUrl = searchParams ? `${backendUrl}?${searchParams}` : backendUrl;
    
console.log('[API] Fetching templates from:', fullUrl);

const response = await fetch(fullUrl, {
      cache: 'no-store',
      // Security: Set timeout to prevent hanging requests
      signal: AbortSignal.timeout(10000), // 10 second timeout
    });
    
    console.log('[API] Backend response status:', response.status);
    
    if (!response.ok) {
      const errorText = await response.text().catch(() => 'Unknown error');
      console.error('[API] Backend error:', response.status, errorText);
      
      // Return a more helpful error for debugging
      return NextResponse.json(
        { 
          error: 'Failed to fetch templates',
          details: process.env.NODE_ENV === 'development' ? errorText : undefined,
          backendUrl: process.env.NODE_ENV === 'development' ? backendUrl : undefined,
          hint: 'Backend service may not be running. See DEPLOYMENT.md for solutions.'
        },
        { status: 503 } // Service Unavailable
      );
    }
    
    const data = await response.json();
    
    // Backend returns { templates: [], total, limit, offset, has_more }
    // Validate and extract the templates array
    if (!data || typeof data !== 'object' || !Array.isArray(data.templates)) {
      console.error('[API] Invalid response format:', typeof data, data);
      return NextResponse.json(
        { error: 'Invalid response format' },
        { status: 500 }
      );
    }
    
    const templates = data.templates;
    console.log('[API] Successfully fetched', templates.length, 'templates');
    
    return NextResponse.json(data, {
      headers: {
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    console.error('[API] Error fetching templates:', error);
    // Security: Don't expose internal error details in production
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: process.env.NODE_ENV === 'development' && error instanceof Error ? error.message : undefined,
        hint: 'Check if backend is deployed and BACKEND_URL is set. See DEPLOYMENT.md'
      },
      { status: 500 }
    );
  }
}
