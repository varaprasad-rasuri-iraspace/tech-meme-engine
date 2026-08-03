import { NextRequest, NextResponse } from "next/server";
import { getBackendUrl } from "@/lib/backendUrl";

const BACKEND_URL = getBackendUrl();

const ALLOWED_PATHS = [
  "discovery/trending",
  "discovery/latest",
  "discovery/top",
  "discovery/memes",
  "ai/suggest",
  "comments",
];

function isAllowedPath(p: string): boolean {
  if (p.includes("..") || p.includes("//")) return false;
  return ALLOWED_PATHS.some((allowed) => p === allowed || p.startsWith(allowed + "/"));
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function GET(request: NextRequest, context: any) {
  const { path: segments = [] } = await context.params;
  const p = (segments as string[]).join("/");

  if (!isAllowedPath(p)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const searchParams = request.nextUrl.searchParams.toString();
  const url = `${BACKEND_URL}/api/${p}${searchParams ? `?${searchParams}` : ""}`;

  try {
    const response = await fetch(url, {
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) {
      return NextResponse.json({ error: `Backend error: ${response.status}` }, { status: response.status });
    }
    
    const data = await response.json();
    const nextResponse = NextResponse.json(data);
    
    // Propagate caching headers from backend and add browser caching
    const cacheControl = response.headers.get("Cache-Control");
    if (cacheControl) {
      nextResponse.headers.set("Cache-Control", cacheControl);
    } else if (p.includes("discovery/trending") || p.includes("discovery/latest") || p.includes("discovery/top")) {
      // Cache discovery endpoints for 60 seconds in client
      nextResponse.headers.set("Cache-Control", "public, max-age=60, s-maxage=60");
    }
    
    const etag = response.headers.get("ETag");
    if (etag) {
      nextResponse.headers.set("ETag", etag);
    }
    
    return nextResponse;
  } catch {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function POST(request: NextRequest, context: any) {
  const { path: segments = [] } = await context.params;
  const p = (segments as string[]).join("/");

  if (!isAllowedPath(p)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const url = `${BACKEND_URL}/api/${p}`;

  try {
    let body = undefined;
    const contentType = request.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      try { body = await request.json(); } catch { body = undefined; }
    }

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(30000),
    });
    if (!response.ok) {
      return NextResponse.json({ error: `Backend error: ${response.status}` }, { status: response.status });
    }
    return NextResponse.json(await response.json());
  } catch {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
