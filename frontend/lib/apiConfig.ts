/**
 * Utility to determine the Backend API URL based on the environment.
 * 
 * Now uses Next.js API routes as a proxy to the backend.
 * This works seamlessly in both local development and production.
 */
export const getApiUrl = (path: string) => {
  // Remove leading slash if present
  const cleanPath = path.startsWith("/") ? path.slice(1) : path;
  
  // If it's a full URL (like Cloudinary), return as-is
  if (cleanPath.startsWith("http://") || cleanPath.startsWith("https://")) {
    return cleanPath;
  }
  
  // For template images, proxy through Next.js API
  if (cleanPath.startsWith("templates/")) {
    const filename = cleanPath.split("/").pop();
    return `/api/templates/${filename}`;
  }
  
  // For API calls, ensure leading slash
  return `/${cleanPath}`;
};
