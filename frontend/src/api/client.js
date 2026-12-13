const API_BASE = "";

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
    let message = "Aanvraag mislukt.";

    if (response.status === 401) {
      message = "Je bent niet ingelogd. Log eerst in.";
    } else if (response.status === 403) {
      message =
        "Je hebt onvoldoende rechten. Alleen Editor of Admin mag dit uitvoeren.";
    }

    try {
      const errorData = await response.json();
      if (errorData?.title) message = errorData.title;
      if (errorData?.detail) message = errorData.detail;
    } catch {
      // Er was geen JSON-foutbericht.
    }

    throw new ApiError(
      response.status,
      `Foutcode ${response.status}: ${message}`
    );
  }

  return response.status === 204 ? null : response.json();
}
