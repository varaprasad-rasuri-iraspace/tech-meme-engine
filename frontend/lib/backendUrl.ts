/**
 * Shared utility to determine the Backend API URL based on the environment.
 * 
 * Priority:
 * 1. BACKEND_URL env var (for production deployments)
 * 2. Vercel experimental services (if configured)
 * 3. localhost:8000 (development fallback)
 */

export function getBackendUrl(): string {
  // 1. Explicit BACKEND_URL (preferred for production)
  if (process.env.BACKEND_URL) {
    return process.env.BACKEND_URL;
  }

  // 2. Vercel experimental services
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}/_/backend`;
  }

  // 3. Development fallback
  return "http://127.0.0.1:8000";
}

export function getBackendApiUrl(path: string): string {
  const base = getBackendUrl();
  const cleanPath = path.startsWith("/") ? path.slice(1) : path;
  return `${base}/api/${cleanPath}`;
}
