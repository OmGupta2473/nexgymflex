import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { LoggerService } from './logger.service';
import { randomUUID } from 'crypto';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  constructor(private readonly loggerService: LoggerService) {}

  use(request: Request, response: Response, next: NextFunction): void {
    const { method, originalUrl, ip } = request;
    const userAgent = request.get('user-agent') || '';
    const startTime = Date.now();
    const requestId = randomUUID();

    // Attach requestId to response headers optionally
    response.setHeader('X-Request-Id', requestId);

    response.on('finish', () => {
      const { statusCode } = response;
      const duration = Date.now() - startTime;
      
      const user = (request as any).user;
      const userId = user?.id || user?.sub;
      const gymId = user?.gymId;

      this.loggerService.logRequest({
        timestamp: new Date().toISOString(),
        method,
        route: originalUrl,
        statusCode,
        duration,
        userId,
        gymId,
        ip,
        userAgent,
        requestId,
      });
    });

    next();
  }
}
