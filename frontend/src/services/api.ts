const API_BASE = '/api';

export function getAuthToken(): string | null {
  return localStorage.getItem('voicecare_token');
}

export function setAuthToken(token: string): void {
  localStorage.setItem('voicecare_token', token);
}

export function removeAuthToken(): void {
  localStorage.removeItem('voicecare_token');
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers = new Headers(options.headers || {});

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  if (response.status === 401) {
    removeAuthToken();
    window.dispatchEvent(new Event('voicecare_auth_expired'));
    throw new Error('Session expired. Please sign in again.');
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `Request failed with status ${response.status}`);
  }

  return data as T;
}

export const api = {
  // Auth
  register: (payload: any) => request<any>('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload: any) => request<any>('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  getMe: () => request<any>('/auth/me'),
  updateProfile: (payload: any) => request<any>('/auth/profile', { method: 'PUT', body: JSON.stringify(payload) }),

  // Family Profiles
  getProfiles: () => request<{ profiles: any[] }>('/profiles'),
  createProfile: (payload: any) => request<any>('/profiles', { method: 'POST', body: JSON.stringify(payload) }),
  updateFamilyProfile: (id: number, payload: any) => request<any>(`/profiles/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteProfile: (id: number) => request<any>(`/profiles/${id}`, { method: 'DELETE' }),

  // Medical History
  getMedicalHistory: (params: { profile_id?: number; category?: string; search?: string } = {}) => {
    const query = new URLSearchParams();
    if (params.profile_id) query.append('profile_id', String(params.profile_id));
    if (params.category) query.append('category', params.category);
    if (params.search) query.append('search', params.search);
    return request<{ records: any[] }>(`/medical-history?${query.toString()}`);
  },
  createMedicalHistory: (payload: any) => request<any>('/medical-history', { method: 'POST', body: JSON.stringify(payload) }),
  updateMedicalHistory: (id: number, payload: any) => request<any>(`/medical-history/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteMedicalHistory: (id: number) => request<any>(`/medical-history/${id}`, { method: 'DELETE' }),

  // Medications
  getMedications: (params: { profile_id?: number; search?: string } = {}) => {
    const query = new URLSearchParams();
    if (params.profile_id) query.append('profile_id', String(params.profile_id));
    if (params.search) query.append('search', params.search);
    return request<{ medications: any[] }>(`/medications?${query.toString()}`);
  },
  createMedication: (payload: any) => request<any>('/medications', { method: 'POST', body: JSON.stringify(payload) }),
  updateMedication: (id: number, payload: any) => request<any>(`/medications/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteMedication: (id: number) => request<any>(`/medications/${id}`, { method: 'DELETE' }),

  // Reminders
  getReminders: (params: { profile_id?: number; is_active?: boolean } = {}) => {
    const query = new URLSearchParams();
    if (params.profile_id) query.append('profile_id', String(params.profile_id));
    if (params.is_active !== undefined) query.append('is_active', String(params.is_active));
    return request<{ reminders: any[] }>(`/reminders?${query.toString()}`);
  },
  getDueReminders: () => request<{ due_reminders: any[] }>('/reminders/due'),
  createReminder: (payload: any) => request<any>('/reminders', { method: 'POST', body: JSON.stringify(payload) }),
  updateReminder: (id: number, payload: any) => request<any>(`/reminders/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteReminder: (id: number) => request<any>(`/reminders/${id}`, { method: 'DELETE' }),
  reminderAction: (logId: number, action: 'completed' | 'snoozed') =>
    request<any>(`/reminders/logs/${logId}/action`, { method: 'POST', body: JSON.stringify({ action }) }),

  // Documents
  getDocuments: (params: { profile_id?: number; category?: string; search?: string } = {}) => {
    const query = new URLSearchParams();
    if (params.profile_id) query.append('profile_id', String(params.profile_id));
    if (params.category) query.append('category', params.category);
    if (params.search) query.append('search', params.search);
    return request<{ documents: any[] }>(`/documents?${query.toString()}`);
  },
  uploadDocument: (formData: FormData) => request<any>('/documents', { method: 'POST', body: formData }),
  updateDocument: (id: number, payload: any) => request<any>(`/documents/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteDocument: (id: number) => request<any>(`/documents/${id}`, { method: 'DELETE' }),

  // Health Search
  searchHealthRecords: (payload: { query: string; profile_id?: number; language?: string }) =>
    request<any>('/search', { method: 'POST', body: JSON.stringify(payload) }),

  // Voice Assistant
  processVoice: (payload: { transcript: string; preferred_language: string; profile_id?: number }) =>
    request<any>('/voice/process', { method: 'POST', body: JSON.stringify(payload) }),
  confirmSaveVoice: (payload: {
    intent: string;
    extracted_data: any;
    profile_id: number;
    original_transcript: string;
    original_language: string;
    english_translation: string;
  }) => request<any>('/voice/confirm-save', { method: 'POST', body: JSON.stringify(payload) })
};
