export interface EmailSendRequest {
  invoice: unknown;
  to: string;
  cc?: string;
  subject: string;
  message: string;
  reminder: boolean;
  sendCopy: boolean;
  turnstileToken: string;
}

export interface EmailSendSuccess {
  ok: true;
  id: string;
  to: string;
  sentAt: string;
}

export interface EmailSendFailure {
  ok: false;
  code:
    | 'validation'
    | 'turnstile'
    | 'rate_limit'
    | 'daily_cap'
    | 'pdf_too_large'
    | 'not_configured'
    | 'send_failed';
  error: string;
  retryable: boolean;
}

export type EmailSendResponse = EmailSendSuccess | EmailSendFailure;
