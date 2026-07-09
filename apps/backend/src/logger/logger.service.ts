import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class LoggerService {
  private readonly logger = new Logger('App');

  logRequest(data: {
    timestamp: string;
    method: string;
    route: string;
    statusCode: number;
    duration: number;
    userId?: string;
    gymId?: string;
    ip?: string;
    userAgent?: string;
    requestId: string;
  }) {
    // Machine readable JSON format directly to stdout to avoid Nest prefixes
    console.log(JSON.stringify({ ...data, level: 'info' }));
  }

  error(message: string, trace?: string, context?: string) {
    this.logger.error(message, trace, context);
  }

  log(message: string, context?: string) {
    this.logger.log(message, context);
  }

  warn(message: string, context?: string) {
    this.logger.warn(message, context);
  }

  debug(message: string, context?: string) {
    this.logger.debug(message, context);
  }
}
