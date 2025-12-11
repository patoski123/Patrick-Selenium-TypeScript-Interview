// src/utils/WebDriverManager.ts

import { Browser, Builder } from 'selenium-webdriver';
import chrome from 'selenium-webdriver/chrome';
import edge from 'selenium-webdriver/edge';
import firefox from 'selenium-webdriver/firefox';

import { config } from './config';

import type { WebDriver } from 'selenium-webdriver';

export class WebDriverManager {
  private static driver: WebDriver | null;

  static async getDriver(): Promise<WebDriver> {
    if (!this.driver) {
      const browserName = config.browser.name;
      if (process.env.DEBUG === 'true') {
        // eslint-disable-next-line no-console
        console.log(` 🌐 Requested browser (from config):  ${config.browser.name}`);
        // eslint-disable-next-line no-console
        console.log(' Running Chrome in HEADED mode (visible browser)');
      }

      switch (browserName) {
        case 'chrome': {
          const options = new chrome.Options();

          // 🔧 Comprehensive password manager & security warnings disable
          const prefs: Record<string, unknown> = {
            // Password manager
            credentials_enable_service: false,
            'profile.password_manager_enabled': false,
            'profile.password_manager_leak_detection': false,

            // Additional password-related settings
            'password_manager.enabled': false,
            password_manager_leak_detection: false,
            'profile.default_content_setting_values.notifications': 2,

            // Autofill settings
            'autofill.profile_enabled': false,
            'autofill.credit_card_enabled': false,

            // Safety check and breach alerts
            'safebrowsing.enabled': false,
            'profile.default_content_settings.popups': 0,
          };

          options.setUserPreferences(prefs);

          // Chrome arguments
          options.addArguments('--disable-save-password-bubble');
          options.addArguments('--disable-notifications');
          options.addArguments('--disable-infobars');
          options.addArguments('--disable-popup-blocking');

          // Use a completely fresh profile directory
          const profilePath = `/tmp/selenium-profile-${Date.now()}`;
          options.addArguments(`--user-data-dir=${profilePath}`);

          // Configure headless mode
          if (config.browser.headless) {
            options.addArguments('--headless=new');
            if (process.env.DEBUG === 'true') {
              // eslint-disable-next-line no-console
              console.log('🤖 Running Chrome in HEADLESS mode');
            }
          } else {
            if (process.env.DEBUG === 'true') {
              // eslint-disable-next-line no-console
              console.log('👀 Running Chrome in HEADED mode (visible browser)');
            }
          }

          // Standard Chrome options for stability
          options.addArguments('--no-sandbox');
          options.addArguments('--disable-dev-shm-usage');
          options.addArguments('--disable-gpu');
          options.addArguments(`--window-size=${config.browser.windowSize.width},${config.browser.windowSize.height}`);
          options.addArguments('--disable-blink-features=AutomationControlled');
          options.addArguments('--disable-extensions');

          // Additional stability options
          options.excludeSwitches('enable-automation');
          options.excludeSwitches('enable-logging');

          this.driver = await new Builder().forBrowser(Browser.CHROME).setChromeOptions(options).build();
          break;
        }

        case 'firefox': {
          const options = new firefox.Options();

          if (config.browser.headless) {
            options.addArguments('-headless');
            if (process.env.DEBUG === 'true') {
              // eslint-disable-next-line no-console
              console.log('🤖 Running Firefox in HEADLESS mode');
            }
          } else {
            if (process.env.DEBUG === 'true') {
              // eslint-disable-next-line no-console
              console.log('👀 Running Firefox in HEADED mode');
            }
          }

          this.driver = await new Builder().forBrowser(Browser.FIREFOX).setFirefoxOptions(options).build();
          break;
        }

        case 'edge': {
          const options = new edge.Options();

          if (config.browser.headless) {
            // Edge (Chromium) supports headless via arg
            options.addArguments('--headless=new');
            if (process.env.DEBUG === 'true') {
              // eslint-disable-next-line no-console
              console.log('🤖 Running Edge in HEADLESS mode');
            }
          } else {
            if (process.env.DEBUG === 'true') {
              // eslint-disable-next-line no-console
              console.log('👀 Running Edge in HEADED mode');
            }
          }

          options.addArguments('--disable-gpu');
          options.addArguments('--no-sandbox');
          options.addArguments(`--window-size=${config.browser.windowSize.width},${config.browser.windowSize.height}`);

          this.driver = await new Builder().forBrowser(Browser.EDGE).setEdgeOptions(options).build();
          break;
        }

        case 'safari': {
          if (process.env.DEBUG === 'true') {
            // eslint-disable-next-line no-console
            console.log('🍏 Running Safari (HEADLESS not supported, ignoring HEADLESS flag)');
          }
          try {
            this.driver = await new Builder().forBrowser(Browser.SAFARI).build();
          } catch (err: unknown) {
            const message = err instanceof Error ? err.message : String(err);

            if (message.includes('Allow remote automation')) {
              // eslint-disable-next-line no-console
              console.error(
                '⚠️ Safari WebDriver is not enabled.\n' +
                  'Enable it via Safari → Settings → Advanced → Show Develop menu,\n' +
                  'then Develop → Allow Remote Automation, or run: safaridriver --enable',
              );
            }
            throw err;
          }
          break;
        }

        default: {
          // eslint-disable-next-line no-console
          console.warn(`⚠️ Unknown browser "${String(browserName)}", falling back to Chrome`);
          const options = new chrome.Options();
          if (config.browser.headless) {
            options.addArguments('--headless=new');
          }
          this.driver = await new Builder().forBrowser(Browser.CHROME).setChromeOptions(options).build();
        }
      }

      // Common timeouts for all browsers
      await this.driver.manage().setTimeouts({
        implicit: config.timeout.implicit,
        pageLoad: config.timeout.pageLoad,
      });

      // Maximise where it makes sense and not headless
      if (!config.browser.headless) {
        try {
          await this.driver.manage().window().maximize();
        } catch {
          // Some drivers (e.g. Safari) may ignore maximize
        }
      }
    }

    // At this point driver is guaranteed non-null
    return this.driver;
  }

  static async quitDriver(): Promise<void> {
    if (this.driver) {
      await this.driver.quit();
      this.driver = null;
    }
  }
}
