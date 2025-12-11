import { By } from "selenium-webdriver";

import { BasePage } from "./BasePage";

import type { WebDriver } from "selenium-webdriver";


export class LoginPage extends BasePage {
  // Locators
  private readonly usernameInput = By.id("user-name");
  private readonly passwordInput = By.id("password");
  private readonly loginButton = By.id("login-button");

  constructor(driver: WebDriver) {
    super(driver);
  }

  async navigateTo(url: string): Promise<void> {
    await this.driver.get(url);
    await this.waits.waitForLocated(this.usernameInput, 10000);
  }

  async login(username: string, password: string): Promise<void> {
    const usernameEl = await this.waits.waitForLocated(this.usernameInput);
    const passwordEl = await this.waits.waitForLocated(this.passwordInput);
    const loginButtonEl = await this.waits.waitForLocated(this.loginButton);

    await usernameEl.clear();
    await usernameEl.sendKeys(username);

    await passwordEl.clear();
    await passwordEl.sendKeys(password);

    await this.actions.clickElement(loginButtonEl, true);
  }
}
