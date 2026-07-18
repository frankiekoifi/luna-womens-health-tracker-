const API_URL =
  import.meta.env.VITE_API_URL || "https://luna-api-39v4.onrender.com/api/v1";

const apiFetch = async (endpoint: string, options: RequestInit = {}) => {
  const token = localStorage.getItem("access_token");

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.detail || `API Error: ${response.status}`);
  }

  return response.json();
};

export const authApi = {
  register: async (email: string, password: string, name: string) => {
    if (!email || !email.includes("@")) {
      throw new Error("Valid email is required");
    }
    if (!password || password.length < 6) {
      throw new Error("Password must be at least 6 characters");
    }
    if (!name || name.trim().length === 0) {
      throw new Error("Name is required");
    }

    const data = await apiFetch("/auth/register", {
      method: "POST",
      body: JSON.stringify({
        email: email.trim(),
        password,
        name: name.trim(),
      }),
    });

    if (data.access_token) {
      localStorage.setItem("access_token", data.access_token);
    }
    return data;
  },

  login: async (username: string, password: string) => {
    const formData = new URLSearchParams();
    formData.append("username", username);
    formData.append("password", password);

    const response = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.detail || "Login failed");
    }

    const data = await response.json();
    if (data.access_token) {
      localStorage.setItem("access_token", data.access_token);
    }
    return data;
  },

  logout: () => {
    localStorage.removeItem("access_token");
  },

  getMe: async () => {
    return apiFetch("/auth/me");
  },
};

export const periodsApi = {
  getAll: async () => {
    return apiFetch("/periods");
  },

  create: async (data: any) => {
    return apiFetch("/periods", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  update: async (id: number, data: any) => {
    return apiFetch(`/periods/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  delete: async (id: number) => {
    return apiFetch(`/periods/${id}`, {
      method: "DELETE",
    });
  },
};

export const dailyLogsApi = {
  getAll: async () => {
    return apiFetch("/daily-logs");
  },

  getByDate: async (date: string) => {
    return apiFetch(`/daily-logs/${date}`);
  },

  create: async (data: any) => {
    return apiFetch("/daily-logs", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  update: async (id: number, data: any) => {
    return apiFetch(`/daily-logs/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  delete: async (id: number) => {
    return apiFetch(`/daily-logs/${id}`, {
      method: "DELETE",
    });
  },
};

export const medicationsApi = {
  getAll: async () => {
    return apiFetch("/medications");
  },

  create: async (data: any) => {
    return apiFetch("/medications", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  update: async (id: number, data: any) => {
    return apiFetch(`/medications/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  delete: async (id: number) => {
    return apiFetch(`/medications/${id}`, {
      method: "DELETE",
    });
  },
};

export const journalApi = {
  getAll: async () => {
    return apiFetch("/journal");
  },

  create: async (data: any) => {
    return apiFetch("/journal", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  delete: async (id: number) => {
    return apiFetch(`/journal/${id}`, {
      method: "DELETE",
    });
  },
};

export const forHerApi = {
  getAll: async () => {
    return apiFetch("/for-her");
  },

  create: async (data: any) => {
    return apiFetch("/for-her", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  update: async (id: number, data: any) => {
    return apiFetch(`/for-her/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  delete: async (id: number) => {
    return apiFetch(`/for-her/${id}`, {
      method: "DELETE",
    });
  },
};

export const insightsApi = {
  getInsights: async () => {
    return apiFetch("/insights");
  },
};

export const weightApi = {
  getAll: async () => {
    return apiFetch("/weight");
  },

  create: async (data: any) => {
    return apiFetch("/weight", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  update: async (id: number, data: any) => {
    return apiFetch(`/weight/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  delete: async (id: number) => {
    return apiFetch(`/weight/${id}`, {
      method: "DELETE",
    });
  },
};

export const ttcApi = {
  getLogs: async () => {
    return apiFetch("/ttc");
  },

  create: async (data: any) => {
    return apiFetch("/ttc", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  update: async (id: number, data: any) => {
    return apiFetch(`/ttc/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  delete: async (id: number) => {
    return apiFetch(`/ttc/${id}`, {
      method: "DELETE",
    });
  },
};

export const statisticsApi = {
  getStats: async () => {
    return apiFetch("/statistics");
  },
};

export const searchApi = {
  search: async (query: string) => {
    return apiFetch(`/search?q=${encodeURIComponent(query)}`);
  },
};

export const pregnancyApi = {
  get: async () => {
    return apiFetch("/pregnancy");
  },

  create: async (data: any) => {
    return apiFetch("/pregnancy", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  update: async (data: any) => {
    return apiFetch("/pregnancy", {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  delete: async () => {
    return apiFetch("/pregnancy", {
      method: "DELETE",
    });
  },
};
