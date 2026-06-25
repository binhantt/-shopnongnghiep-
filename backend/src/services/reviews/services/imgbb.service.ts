import { Injectable } from '@nestjs/common';
import { getEnv } from '../../../shared/env';

@Injectable()
export class ImgbbService {
  private readonly apiKey: string;
  private readonly uploadUrl: string;

  constructor() {
    this.apiKey = getEnv('IMGBB_API_KEY', '');
    this.uploadUrl = getEnv('IMGBB_UPLOAD_URL', 'https://api.imgbb.com/1/upload');
  }

  async upload(base64Image: string): Promise<string> {
    if (!this.apiKey) {
      throw new Error('IMGBB_API_KEY is not configured');
    }

    // Strip data:image/...;base64, prefix if present
    const imageData = base64Image.includes('base64,')
      ? base64Image.split('base64,')[1]
      : base64Image;

    const formData = new URLSearchParams();
    formData.append('key', this.apiKey);
    formData.append('image', imageData);

    const response = await fetch(this.uploadUrl, {
      method: 'POST',
      body: formData,
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`ImgBB upload failed: ${response.status} ${text}`);
    }

    const result = (await response.json()) as {
      data?: { url?: string; display_url?: string };
    };

    return result.data?.url ?? result.data?.display_url ?? '';
  }
}
