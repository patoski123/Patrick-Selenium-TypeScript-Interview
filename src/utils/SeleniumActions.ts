// src/utils/SeleniumActions.ts
import { SeleniumWaits } from "./SeleniumWaits";

import type { WebDriver, WebElement } from "selenium-webdriver";


export class SeleniumActions {
  private driver: WebDriver;
  private waits: SeleniumWaits;

  constructor(driver: WebDriver, waits?: SeleniumWaits) {
    this.driver = driver;
    this.waits = waits ?? new SeleniumWaits(driver);
  }

  /**
   * Cross-browser safe click.
   * - Optionally waits for visibility.
   * - Falls back to scrollIntoView + JS click (helps Safari a lot).
   */
  async clickElement(
    element: WebElement,
    ensureVisible = false,
  ): Promise<void> {
    if (ensureVisible) {
      await this.waits.waitForVisibleElement(element);
    }

    try {
      await element.click();
    } catch {
      await this.driver.executeScript(
        'arguments[0].scrollIntoView({block: "center", inline: "center"});',
        element,
      );
      await this.driver.sleep(200);
      await this.driver.executeScript("arguments[0].click();", element);
    }
  }
}
