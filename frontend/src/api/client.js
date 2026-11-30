// One place that talks to the backend. Every call goes to /api/... on the
// same origin: Vite forwards it to Express in development, Netlify will in
// production.

export class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`/api${path}`, {
      ...options,
      headers: { "Content-Type": "application/json", ...options.headers },
    });
  } catch {
    // fetch only throws when the request never got a response at all.
    throw new ApiError(0, "Can't reach the server. Check your internet connection.");
  }

  // The backend always answers with JSON, but a proxy error page may not.
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new ApiError(
      res.status,
      data?.error?.message || "Something went wrong. Please try again.",
      data?.error?.details
    );
  }

  return data;
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: "POST", body: JSON.stringify(body ?? {}) }),
  patch: (path, body) => request(path, { method: "PATCH", body: JSON.stringify(body) }),
};
