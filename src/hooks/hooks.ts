// src/hooks/hooks.ts
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { After, Before, Status, setDefaultTimeout } from '@cucumber/cucumber';

import { WebDriverManager } from '../utils/WebDriverManager';

import type { CustomWorld } from '../world/custom-world';

setDefaultTimeout(30_000); // GLOBAL for the entire framework
Before(async function (this: CustomWorld) {
  await this.initDriver();
});

After(async function (this: CustomWorld, scenario) {
  const driver = this.driver;

  if (driver && scenario.result?.status === Status.FAILED) {
    try {
      const screenshotBase64 = await driver.takeScreenshot();

      const screenshotsDir = join(process.cwd(), 'screenshots');
      const safeScenarioName = scenario.pickle.name.replace(/[^a-z0-9-_]+/gi, '_');
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const fileName = `${safeScenarioName}_${timestamp}.png`;
      const filePath = join(screenshotsDir, fileName);

      await mkdir(screenshotsDir, { recursive: true });
      await writeFile(filePath, screenshotBase64, { encoding: 'base64' });

      this.attach(Buffer.from(screenshotBase64, 'base64'), 'image/png');
      this.attach(`Screenshot saved to: ${filePath}`, 'text/plain');
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('Failed to capture screenshot on failure:', err);
    }
  }

  await WebDriverManager.quitDriver();
  this.clearState();
});
