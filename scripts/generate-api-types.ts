import { execSync } from 'child_process';
import fs from 'fs/promises';

const specUrl = process.env.OPENAPI_SPEC_URL || 'http://localhost:8080/api/v1/api-docs';
const outputPath = 'types/api-generated.d.ts';

async function main() {
  try {
    execSync(`npx openapi-typescript ${specUrl} -o ${outputPath}`, { stdio: 'inherit' });
  } catch (error) {
    console.warn('Failed to fetch live OpenAPI spec.');

    try {
      await fs.access(outputPath);
      console.warn(`Existing ${outputPath} kept as fallback.`);
    } catch {
      console.error(`No fallback ${outputPath} found.`);
      process.exit(1);
    }
  }
}

main();
