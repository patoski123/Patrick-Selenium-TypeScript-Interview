import { World, setWorldConstructor } from '@cucumber/cucumber';

import { PageFactory } from '../utils/PageFactory';
import { WebDriverManager } from '../utils/WebDriverManager';

import type { IWorldOptions } from '@cucumber/cucumber';
import type { WebDriver } from 'selenium-webdriver';

export class CustomWorld extends World {
  driver!: WebDriver;
  pages!: PageFactory;

  private state = new Map<string, unknown>();

  constructor(options: IWorldOptions) {
    super(options);
  }

  async initDriver(): Promise<WebDriver> {
    if (!this.driver) {
      this.driver = await WebDriverManager.getDriver();
      // Initialise the page factory once we have a driver
      this.pages = new PageFactory(this.driver);
    }
    return this.driver;
  }

  setState<T>(key: string, value: T): void {
    this.state.set(key, value);
  }

  getState<T>(key: string): T | undefined {
    return this.state.get(key) as T | undefined;
  }

  clearState(): void {
    this.state.clear();
  }
}

setWorldConstructor(CustomWorld);
