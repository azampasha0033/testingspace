import { API_CONFIG } from "@/config/api";

export interface RestrictedNumber {
  _id?: string;
  clientId?: string;
  phoneNumber: string;
  reason?: string;
  addedOn?: string;
}

export interface UploadRestrictedNumbersResponse {
  success: boolean;
  count: number;
  message: string;
}

export interface AddRestrictedNumberPayload {
  phoneNumber: string;
  reason?: string;
}

class RestrictedNumbersService {
  private getHeaders(apiKey: string) {
    return {
      ...API_CONFIG.COMMON_HEADERS,
      apiKey: apiKey,
    };
  }

  async uploadCSV(clientId: string, apiKey: string, file: File): Promise<UploadRestrictedNumbersResponse> {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(
      `${API_CONFIG.CHAT_BASE_URL}/restricted-numbers/upload/${clientId}`,
      {
        method: "POST",
        headers: {
          apiKey: apiKey,
          "ngrok-skip-browser-warning": "true",
        },
        body: formData,
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Failed to upload CSV");
    }

    return response.json();
  }

  async getRestrictedNumbers(clientId: string, apiKey: string): Promise<RestrictedNumber[]> {
    const response = await fetch(
      `${API_CONFIG.CHAT_BASE_URL}/restricted-numbers/${clientId}`,
      {
        method: "GET",
        headers: this.getHeaders(apiKey),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Failed to fetch restricted numbers");
    }

    const data = await response.json();
    return data.numbers || [];
  }

  async addRestrictedNumber(
    clientId: string,
    apiKey: string,
    payload: AddRestrictedNumberPayload
  ): Promise<RestrictedNumber> {
    const response = await fetch(
      `${API_CONFIG.CHAT_BASE_URL}/restricted-numbers/${clientId}/add`,
      {
        method: "POST",
        headers: this.getHeaders(apiKey),
        body: JSON.stringify(payload),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Failed to add restricted number");
    }

    return response.json();
  }

  async deleteRestrictedNumber(
    clientId: string,
    apiKey: string,
    phoneNumber: string
  ): Promise<void> {
    const response = await fetch(
      `${API_CONFIG.CHAT_BASE_URL}/restricted-numbers/${clientId}/${phoneNumber}`,
      {
        method: "DELETE",
        headers: this.getHeaders(apiKey),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Failed to delete restricted number");
    }
  }
}

export const restrictedNumbersService = new RestrictedNumbersService();
