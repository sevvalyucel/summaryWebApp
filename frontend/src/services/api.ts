const API_BASE_URL = 'http://localhost:5000/api';

export interface Meeting {
  id: string;
  title?: string;
  rawNotes: string;
  summaryJson: string;
  decisionsJson: string;
  actionsJson: string;
  emailDraft: string;
  createdAt: string;
  updatedAt: string;
}

export interface SummarizeRequest {
  title?: string;
  rawNotes: string;
}

export interface SummarizeResponse {
  id: string;
  summary: string[];
  decisions: string[];
  actions: Array<{
    assignee: string;
    action: string;
    dueDate?: string;
  }>;
  emailDraft: string;
}

class ApiService {
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  async getMeetings(): Promise<Meeting[]> {
    return this.request<Meeting[]>('/meetings');
  }

  async getMeeting(id: string): Promise<Meeting> {
    return this.request<Meeting>(`/meetings/${id}`);
  }

  async summarizeMeeting(request: SummarizeRequest): Promise<SummarizeResponse> {
    return this.request<SummarizeResponse>('/meetings/summarize', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  async downloadMeeting(id: string): Promise<Blob> {
    const response = await fetch(`${API_BASE_URL}/meetings/${id}/download`);
    if (!response.ok) {
      throw new Error(`Download Error: ${response.status} ${response.statusText}`);
    }
    return response.blob();
  }
}

export const apiService = new ApiService();
