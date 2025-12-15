import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return JSON.stringify({
      message: 'Hello World!',
      timestamp: new Date().toISOString(),
      status: 'success',
      code: 200,
    });
  }
}
