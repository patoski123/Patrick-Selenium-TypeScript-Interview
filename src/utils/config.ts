// src/utils/config.ts
// Load environment variables from .env file FIRST
import dotenv from 'dotenv';

dotenv.config();

export type BrowserName = 'chrome' | 'firefox' | 'edge' | 'safari';

export interface BrowserConfig {
  name: BrowserName;
  headless: boolean;
  windowSize: {
    width: number;
    height: number;
  };
}

export interface Config {
  baseUrl: string;
  timeout: {
    implicit: number;
    explicit: number;
    pageLoad: number;
  };
  credentials: {
    standardUser: {
      username: string;
      password: string;
    };
  };
  browser: BrowserConfig;
}

// Normalise HEADLESS env var
const isHeadless = (): boolean => {
  const headlessEnv = process.env.HEADLESS?.toLowerCase();

  if (headlessEnv === 'false' || headlessEnv === '0' || headlessEnv === 'no') {
    return false;
  }

  if (headlessEnv === 'true' || headlessEnv === '1' || headlessEnv === 'yes') {
    return true;
  }

  // Default: headless mode (for CI/CD)
  return true;
};

// Normalise BROWSER env var to a safe BrowserName
const resolveBrowserName = (): BrowserName => {
  const raw = (process.env.BROWSER ?? 'chrome').toLowerCase();

  switch (raw) {
    case 'chrome':
    case 'firefox':
    case 'edge':
    case 'safari':
      return raw;
    default:
      // eslint-disable-next-line no-console
      console.warn(`⚠️ Unknown BROWSER "${raw}", falling back to "chrome"`);
      return 'chrome';
  }
};

export const config: Config = {
  baseUrl: process.env.BASE_URL ?? 'https://www.saucedemo.com/',
  timeout: {
    implicit: Number(process.env.IMPLICIT_WAIT ?? 10000),
    explicit: Number(process.env.EXPLICIT_WAIT ?? 30000),
    pageLoad: Number(process.env.PAGE_LOAD_TIMEOUT ?? 30000),
  },
  credentials: {
    standardUser: {
      username: process.env.TEST_USERNAME ?? 'standard_user',
      password: process.env.TEST_PASSWORD ?? 'secret_sauce',
    },
  },
  browser: {
    name: resolveBrowserName(),
    headless: isHeadless(),
    windowSize: {
      width: Number(process.env.WINDOW_WIDTH ?? 1920),
      height: Number(process.env.WINDOW_HEIGHT ?? 1080),
    },
  },
};

// Log configuration on startup (helpful for debugging)
if (process.env.DEBUG === 'true') {
  // eslint-disable-next-line no-console
  console.log('📋 Test Configuration:');
  // eslint-disable-next-line no-console
  console.log(`   Base URL:     ${config.baseUrl}`);
  // eslint-disable-next-line no-console
  console.log(`   Browser:      ${config.browser.name}`);
  // eslint-disable-next-line no-console
  console.log(`   Headless:     ${config.browser.headless}`);
  // eslint-disable-next-line no-console
  console.log(`   Window Size:  ${config.browser.windowSize.width}x${config.browser.windowSize.height}`);
}
