import { Logger } from '@nestjs/common';

const SENSITIVE_FIELDS = [
  'password',
  'token',
  'apiKey',
  'api_key',
  'secret',
  'authorization',
  'credit_card',
  'ssn',
];

const SENSITIVE_PATTERNS = [
  /sk-[a-zA-Z0-9]{20,}/g,
  /Bearer\s+[a-zA-Z0-9._-]+/g,
];

export class SecureLogger {
  private readonly logger: Logger;

  constructor(context: string) {
    this.logger = new Logger(context);
  }

  static maskSensitiveData(data: string): string {
    let masked = data;
    
    for (const pattern of SENSITIVE_PATTERNS) {
      masked = masked.replace(pattern, '[REDACTED]');
    }

    return masked;
  }

  static maskObject(obj: Record<string, unknown>): Record<string, unknown> {
    const masked = { ...obj };
    
    for (const key of Object.keys(masked)) {
      if (SENSITIVE_FIELDS.some((field) => key.toLowerCase().includes(field))) {
        (masked as any)[key] = '[REDACTED]';
      } else if (typeof (masked as any)[key] === 'string') {
        (masked as any)[key] = SecureLogger.maskSensitiveData(
          (masked as any)[key] as string,
        );
      }
    }

    return masked;
  }

  debug(message: string, ...optionalParams: any[]): void {
    this.logger.debug(message, ...optionalParams);
  }

  log(message: string, ...optionalParams: any[]): void {
    this.logger.log(message, ...optionalParams);
  }

  warn(message: string, ...optionalParams: any[]): void {
    this.logger.warn(message, ...optionalParams);
  }

  error(message: string, error?: Error, ...optionalParams: any[]): void {
    this.logger.error(message, error?.stack, ...optionalParams);
  }

  verbose(message: string, ...optionalParams: any[]): void {
    this.logger.verbose(message, ...optionalParams);
  }
}
