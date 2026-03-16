import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';

export const loadEnvConfig = () => {
  const env = process.env.NODE_ENV || 'development';
  const envFiles = ['.env.local', `.env.${env}`];
  const config: Record<string, string> = {};

  for (const file of envFiles) {
    const filePath = path.resolve(process.cwd(), file);
    if (fs.existsSync(filePath)) {
      const parsed = dotenv.parse(fs.readFileSync(filePath));
      Object.assign(config, parsed);
    }
  }

  return config;
};
