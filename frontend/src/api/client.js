const API_BASE = "http://localhost:5224";

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export async function apiRequest(path, options = {}) {
  const { body, ...rest } = options;

  const request = {
    ...rest,
    credentials: "include",
    headers: {
      ...(body !== undefined
        ? { "Content-Type": "application/json" }
        : {}),
      ...options.headers,
    },
    ...(body !== undefined
      ? { body: JSON.stringify(body) }
      : {}),
  };

  const response = await fetch(`${API_BASE}${path}`, request);

  if (!response.ok) {
    let message = `Aanvraag mislukt (${response.status}).`;

    if (response.status === 401) {
      message = "Je bent niet ingelogd. Log eerst in.";
    }

    if (response.status === 403) {
      message =
        "Je hebt onvoldoende rechten. Alleen Editor of Admin mag dit uitvoeren.";
    }

    try {
      const errorData = await response.json();

      if (errorData?.title) {
        message = errorData.title;
      }

      if (errorData?.detail) {
        message = errorData.detail;
      }
    } catch {
      // Geen JSON-foutmelding beschikbaar.
    }

    throw new ApiError(response.status, message);
  }

  if (response.status === 204) {
    return null;
  }

  const text = await response.text();

  if (!text) {
    return null;
  }

  return JSON.parse(text);
}
