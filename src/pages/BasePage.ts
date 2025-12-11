// src/pages/BasePage.ts

import { SeleniumActions } from '../utils/SeleniumActions';
import { SeleniumWaits } from '../utils/SeleniumWaits';

import type { WebDriver } from 'selenium-webdriver';

export abstract class BasePage {
  protected readonly driver: WebDriver;
  protected readonly waits: SeleniumWaits;
  protected readonly actions: SeleniumActions;

  protected constructor(driver: WebDriver) {
    this.driver = driver;
    this.waits = new SeleniumWaits(driver);
    this.actions = new SeleniumActions(driver, this.waits);
  }
}
