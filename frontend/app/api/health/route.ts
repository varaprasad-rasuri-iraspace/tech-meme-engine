import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const backendUrl = process.env.BACKEND_URL
      ? `${process.env.BACKEND_URL}/health`
      : 'http://127.0.0.1:8000/health';

    await fetch(backendUrl, { signal: AbortSignal.timeout(15000) });
    return NextResponse.json({ status: 'ok' });
  } catch {
    return NextResponse.json({ status: 'unavailable' }, { status: 503 });
  }
}
