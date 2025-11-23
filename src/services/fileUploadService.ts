
import { API_CONFIG } from '@/config/api';

export interface UploadResponse {
  ok: boolean;
  fileUrl: string;
  mimetype: string;
  filename: string;
}

export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

export const fileUploadService = {
  async uploadFile(
    file: File,
    onProgress?: (progress: UploadProgress) => void
  ): Promise<UploadResponse> {
    return new Promise((resolve, reject) => {
      const formData = new FormData();
      formData.append('file', file);

      const xhr = new XMLHttpRequest();

      // Track upload progress
      xhr.upload.addEventListener('progress', (event) => {
        if (event.lengthComputable && onProgress) {
          const percentage = Math.round((event.loaded / event.total) * 100);
          onProgress({
            loaded: event.loaded,
            total: event.total,
            percentage
          });
        }
      });

      xhr.addEventListener('load', () => {
        if (xhr.status === 200) {
          try {
            const response = JSON.parse(xhr.responseText);
            console.log('File upload response:', response);
            
            // Validate response structure
            if (!response.ok || !response.fileUrl) {
              reject(new Error('Invalid upload response: missing required fields'));
              return;
            }
            
            resolve(response);
          } catch (error) {
            console.error('Failed to parse upload response:', xhr.responseText);
            reject(new Error('Invalid response format'));
          }
        } else {
          console.error('Upload failed:', xhr.status, xhr.responseText);
          reject(new Error(`Upload failed with status ${xhr.status}`));
        }
      });

      xhr.addEventListener('error', () => {
        reject(new Error('Upload failed'));
      });

      xhr.addEventListener('abort', () => {
        reject(new Error('Upload cancelled'));
      });

      xhr.open('POST', `${API_CONFIG.CHAT_BASE_URL}/upload`);
      xhr.send(formData);
    });
  }
};
