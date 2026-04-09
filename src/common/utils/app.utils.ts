import { Logger, ValidationPipe } from '@nestjs/common';

export function setupGlobalPipes(app: any): void {
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
      exceptionFactory: (errors) => {
        const messages = errors
          .map((err) => {
            const constraints = err.constraints;
            return constraints ? Object.values(constraints).join(', ') : '';
          })
          .filter((msg) => msg.length > 0);

        return new Error(`Validation failed: ${messages.join('; ')}`);
      },
    }),
  );
}

export function createLogger(context: string): Logger {
  return new Logger(context);
}
