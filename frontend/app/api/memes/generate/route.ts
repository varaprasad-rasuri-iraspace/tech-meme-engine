import { NextRequest, NextResponse } from 'next/server';
import { getBackendUrl } from '@/lib/backendUrl';

// Security: Define expected request body structure
interface MemeGenerateRequest {
  template_id: string;
  top_text: string;
  bottom_text: string;
}

// Security: Input validation
function validateMemeRequest(body: any): body is MemeGenerateRequest {
  if (!body || typeof body !== 'object') return false;
  
  // Validate template_id
  if (!body.template_id || typeof body.template_id !== 'string') return false;
  
  // Validate text fields (allow empty strings but must be strings)
  if (typeof body.top_text !== 'string' || typeof body.bottom_text !== 'string') return false;
  
  // Security: Limit text length to prevent abuse
  if (body.top_text.length > 200 || body.bottom_text.length > 200) return false;
  
  return true;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Security: Validate input
    if (!validateMemeRequest(body)) {
      return NextResponse.json(
        { error: 'Invalid request body' },
        { status: 400 }
      );
    }
    
    const backendUrl = `${getBackendUrl()}/api/memes/generate`;
    
    const response = await fetch(backendUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      cache: 'no-store',
      // Security: Set timeout to prevent hanging requests
      signal: AbortSignal.timeout(30000), // 30 second timeout for image generation
    });
    
    if (!response.ok) {
      // Security: Don't expose internal error details
      return NextResponse.json(
        { error: 'Failed to generate meme' },
        { status: response.status }
      );
    }
    
    const data = await response.json();
    
    // Security: Validate response structure
    if (!data || typeof data !== 'object' || !data.meme_id || !data.image_url) {
      return NextResponse.json(
        { error: 'Invalid response format' },
        { status: 500 }
      );
    }
    
    return NextResponse.json(data, {
      headers: {
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    console.error('Error generating meme:', error);
    // Security: Don't expose internal error details
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
