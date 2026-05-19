import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

@Injectable()
export class FirebaseProvider {
  private readonly logger = new Logger(FirebaseProvider.name);
  private accessToken: string | null = null;
  private tokenExpiry = 0;

  constructor(private readonly config: ConfigService) {}

  private async getAccessToken(): Promise<string | null> {
    const clientEmail = this.config.get<string>('fcm.clientEmail');
    const privateKey = this.config.get<string>('fcm.privateKey');
    const projectId = this.config.get<string>('fcm.projectId');

    if (!clientEmail || !privateKey || !projectId) return null;

    if (this.accessToken && Date.now() < this.tokenExpiry) {
      return this.accessToken;
    }

    const now = Math.floor(Date.now() / 1000);
    const header = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
    const claim = Buffer.from(
      JSON.stringify({
        iss: clientEmail,
        scope: 'https://www.googleapis.com/auth/firebase.messaging',
        aud: 'https://oauth2.googleapis.com/token',
        iat: now,
        exp: now + 3600,
      }),
    ).toString('base64url');

    const signInput = `${header}.${claim}`;
    const sign = crypto.createSign('RSA-SHA256');
    sign.update(signInput);
    const signature = sign.sign(privateKey, 'base64url');
    const jwt = `${signInput}.${signature}`;

    const res = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
        assertion: jwt,
      }),
    });

    const data = await res.json();
    if (!data.access_token) {
      this.logger.error('Failed to obtain FCM access token');
      return null;
    }

    this.accessToken = data.access_token;
    this.tokenExpiry = Date.now() + (data.expires_in - 60) * 1000;
    return this.accessToken;
  }

  async sendToToken(
    token: string,
    title: string,
    body: string,
    data?: Record<string, string>,
  ): Promise<{ success: boolean; messageId?: string; error?: string }> {
    const projectId = this.config.get<string>('fcm.projectId');
    const accessToken = await this.getAccessToken();

    if (!projectId || !accessToken) {
      this.logger.warn('FCM not configured — skipping push');
      return { success: false, error: 'FCM not configured' };
    }

    const res = await fetch(
      `https://fcm.googleapis.com/v1/projects/${projectId}/messages:send`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: {
            token,
            notification: { title, body },
            data: data || {},
          },
        }),
      },
    );

    const result = await res.json();
    if (!res.ok) {
      return { success: false, error: result.error?.message || 'FCM send failed' };
    }
    return { success: true, messageId: result.name };
  }

  async sendToTopic(
    topic: string,
    title: string,
    body: string,
    data?: Record<string, string>,
  ): Promise<{ success: boolean; messageId?: string; error?: string }> {
    const projectId = this.config.get<string>('fcm.projectId');
    const accessToken = await this.getAccessToken();
    if (!projectId || !accessToken) return { success: false, error: 'FCM not configured' };

    const res = await fetch(
      `https://fcm.googleapis.com/v1/projects/${projectId}/messages:send`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: {
            topic,
            notification: { title, body },
            data: data || {},
          },
        }),
      },
    );

    const result = await res.json();
    if (!res.ok) return { success: false, error: result.error?.message };
    return { success: true, messageId: result.name };
  }
}
