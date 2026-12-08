import 'dotenv/config';

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable ${name}. Copy .env.example to .env.`);
  }
  return value;
}

export const env = {
  baseUrl: required('BASE_URL').replace(/\/+$/, ''),
  email: required('QA_EMAIL'),
  password: required('QA_PASSWORD'),
} as const;
