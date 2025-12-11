// src/utils/SeleniumWaits.ts
import { until } from "selenium-webdriver";

import { config } from "./config";

import type { WebDriver, WebElement , By} from "selenium-webdriver";


export class SeleniumWaits {
  private driver: WebDriver;
  private defaultTimeout: number;

  constructor(driver: WebDriver, defaultTimeout = config.timeout.explicit) {
    this.driver = driver;
    this.defaultTimeout = defaultTimeout;
  }

  async waitForLocated(locator: By, timeoutMs?: number): Promise<WebElement> {
    return this.driver.wait(
      until.elementLocated(locator),
      timeoutMs ?? this.defaultTimeout,
    );
  }

  async waitForVisibleElement(
    element: WebElement,
    timeoutMs?: number,
  ): Promise<WebElement> {
    return this.driver.wait(
      until.elementIsVisible(element),
      timeoutMs ?? this.defaultTimeout,
    );
  }
}
