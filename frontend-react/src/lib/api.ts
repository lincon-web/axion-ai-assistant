const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "https://axion-ai-backend-xitn.onrender.com";

const TOKEN_KEY = "axion-auth-token";
const USER_KEY = "axion-auth-user";

export type AuthUser = {
  id: number;
  name: string;
  email: string;
};

export type LoginResponse = {
  access_token: string;
  token_type: string;
  user: AuthUser;
};

export type RegisterResponse = {
  message: string;
  user: AuthUser;
};

export type ConversationSummary = {
  id: string;
  title: string;
  updated_at: string;
};

export type ConversationMessage = {
  role: "user" | "assistant";
  content: string;
};

export type ConversationHistory = {
  session_id: string;
  messages: ConversationMessage[];
};

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}


// ----------------------------------
// AUTHENTICATION STORAGE
// ----------------------------------

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser(): AuthUser | null {
  try {
    const user = localStorage.getItem(USER_KEY);
    return user ? JSON.parse(user) : null;
  } catch {
    return null;
  }
}

export function saveAuth(data: LoginResponse) {
  localStorage.setItem(TOKEN_KEY, data.access_token);
  localStorage.setItem(USER_KEY, JSON.stringify(data.user));
}

export function saveUser(user: AuthUser) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

// ----------------------------------
// CENTRAL API REQUEST HANDLER
// ----------------------------------

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
  authenticated = true
): Promise<T> {
  const headers = new Headers(options.headers);

  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (authenticated) {
    const token = getToken();

    if (!token) {
      throw new ApiError("Please sign in to continue.", 401);
    }

    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let message = "Something went wrong. Please try again.";

    try {
      const data = await response.json();
      message = data.detail || message;
    } catch {
      // Keep the default error message.
    }

    throw new ApiError(message, response.status);
  }

  return response.json() as Promise<T>;
}

// ----------------------------------
// AUTHENTICATION
// ----------------------------------

export function register(
  name: string,
  email: string,
  password: string
) {
  return apiRequest<RegisterResponse>(
    "/auth/register",
    {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    },
    false
  );
}

export async function login(email: string, password: string) {
  const data = await apiRequest<LoginResponse>(
    "/auth/login",
    {
      method: "POST",
      body: JSON.stringify({ email, password }),
    },
    false
  );

  saveAuth(data);
  return data;
}

export async function getCurrentUser() {
  const user = await apiRequest<AuthUser>("/auth/me");
  saveUser(user);
  return user;
}

export function deleteAccount(password: string) {
  return apiRequest<{ message: string }>(
    "/auth/delete-account",
    {
      method: "DELETE",
      body: JSON.stringify({ password }),
    }
  );
}

// ----------------------------------
// PASSWORD MANAGEMENT
// ----------------------------------

export type ChangePasswordPayload = {
  current_password: string;
  new_password: string;
};

export function changePassword(payload: ChangePasswordPayload) {
  return apiRequest<{ message: string }>(
    "/auth/change-password",
    {
      method: "PUT",
      body: JSON.stringify(payload),
    }
  );
}

// ----------------------------------
// CONVERSATIONS
// ----------------------------------

export function getConversations() {
  return apiRequest<ConversationSummary[]>("/conversations");
}

export function getConversationHistory(id: string) {
  return apiRequest<ConversationHistory>(
    `/chat/history/${encodeURIComponent(id)}`
  );
}

export function renameConversation(id: string, title: string) {
  return apiRequest<{ message: string; id: string; title: string }>(
    `/conversations/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify({ title }),
    }
  );
}

export function deleteConversation(id: string) {
  return apiRequest<{ message: string }>(
    `/chat/clear/${encodeURIComponent(id)}`,
    { method: "DELETE" }
  );
}

// ----------------------------------
// CHAT STREAMING
// We'll add the SSE reader in the next stage.
// ----------------------------------

export { API_BASE_URL };


export type ChatProfile = {
  name?: string;
  role?: string;
  interests?: string;
  goals?: string;
};

export type ChatMemory = {
  content: string;
  category?: string;
};

export type IntelligencePreferences = {
  responseStyle: string;
  responseTone: string;
  creativity: number;
  customInstructions: string;
};

export type StreamChatOptions = {
  message: string;
  sessionId?: string;
  profile?: ChatProfile;
  memories?: ChatMemory[];
  signal?: AbortSignal;
  onStart?: (sessionId: string) => void;
  onChunk: (content: string) => void;
  onDone?: (sessionId: string) => void;
  intelligencePreferences?: IntelligencePreferences;
};

type StreamEvent =
  | { type: "start"; session_id: string }
  | { type: "chunk"; content: string }
  | { type: "done"; session_id: string }
  | { type: "error"; message: string };

export async function streamChat(options: StreamChatOptions) {
  const token = getToken();

  if (!token) {
    throw new ApiError("Please sign in to continue.", 401);
  }

  const response = await fetch(`${API_BASE_URL}/chat/stream`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      Accept: "text/event-stream",
    },
    body: JSON.stringify({
      message: options.message,
      session_id: options.sessionId ?? null,
      profile: options.profile ?? {},
      memories: options.memories ?? [],
      intelligence_preferences: {
  response_style:
    options.intelligencePreferences?.responseStyle ?? "balanced",

  response_tone:
    options.intelligencePreferences?.responseTone ?? "friendly",

  creativity:
    options.intelligencePreferences?.creativity ?? 50,

  custom_instructions:
    options.intelligencePreferences?.customInstructions ?? "",
},
    }),
    signal: options.signal,
  });

  if (!response.ok) {
    let message = "Unable to connect to AXION.";

    try {
      const data = await response.json();
      message = data.detail || message;
    } catch {
      // Use the fallback message.
    }

    throw new ApiError(message, response.status);
  }

  if (!response.body) {
    throw new ApiError("The server returned an empty response.", 500);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  let buffer = "";
  let completed = false;
  let activeSessionId = options.sessionId ?? "";

  const processFrame = (frame: string) => {
    const data = frame
      .split(/\r?\n/)
      .filter((line) => line.startsWith("data:"))
      .map((line) => line.slice(5).trim())
      .join("\n");

    if (!data) return;

    let event: StreamEvent;

    try {
      event = JSON.parse(data) as StreamEvent;
    } catch {
      throw new ApiError("AXION returned an invalid stream event.", 500);
    }

    switch (event.type) {
      case "start":
        activeSessionId = event.session_id;
        options.onStart?.(activeSessionId);
        break;

      case "chunk":
        options.onChunk(event.content);
        break;

      case "done":
        activeSessionId = event.session_id;
        completed = true;
        options.onDone?.(activeSessionId);
        break;

      case "error":
        throw new ApiError(event.message, 500);
    }
  };

  try {
    while (true) {
      const { value, done } = await reader.read();

      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      const frames = buffer.split(/\r?\n\r?\n/);
      buffer = frames.pop() ?? "";

      for (const frame of frames) {
        processFrame(frame);
      }
    }

    buffer += decoder.decode();

    if (buffer.trim()) {
      processFrame(buffer);
    }

    if (!completed) {
      throw new ApiError(
        "The connection ended before AXION finished responding.",
        500
      );
    }

    return { sessionId: activeSessionId };
  } finally {
    reader.releaseLock();
  }
}
