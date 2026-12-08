// Runs before `npm test`: creates .env from .env.example if it does not exist,
// so the suite starts with a single command and no credentials live in the code.
import { copyFileSync, existsSync } from 'node:fs';

if (!existsSync('.env')) {
  copyFileSync('.env.example', '.env');
  console.log('Created .env from .env.example');
}
