import { existsSync } from 'node:fs';
import { Client } from 'basic-ftp';

const required = ['FTP_HOST', 'FTP_USERNAME', 'FTP_PASSWORD', 'FTP_TARGET_DIR'];
for (const name of required) {
  if (!process.env[name]?.trim()) {
    throw new Error(`Missing required setting: ${name}`);
  }
}

const target = process.env.FTP_TARGET_DIR;
const segments = target.replaceAll('\\', '/').split('/').filter(Boolean);
if (!segments.length || segments.some((segment) => segment === '.' || segment === '..')) {
  throw new Error('FTP_TARGET_DIR must identify a non-root deployment directory.');
}

if (!existsSync('dist/eservice-external-frontend/browser/index.html')) {
  throw new Error('Build output is missing; refusing to clean the FTP target.');
}

const keep = new Set(['web.config', 'resource', 'resources']);
const client = new Client();

try {
  await client.access({
    host: process.env.FTP_HOST,
    user: process.env.FTP_USERNAME,
    password: process.env.FTP_PASSWORD,
    port: 21,
    secure: false,
  });
  // Fail if the configured directory does not exist; never fall back to the FTP root.
  await client.cd(target);
  const entries = await client.list();
  for (const entry of entries) {
    if (entry.name === '.' || entry.name === '..' || keep.has(entry.name.toLowerCase())) {
      console.log(`Keeping: ${entry.name}`);
      continue;
    }
    if (/[\\/\r\n]/.test(entry.name)) {
      throw new Error('FTP listing contains an invalid entry name.');
    }
    console.log(`Deleting: ${entry.name}`);
    if (entry.isDirectory) {
      await client.removeDir(entry.name);
    } else {
      await client.remove(entry.name);
    }
  }
} finally {
  client.close();
}
