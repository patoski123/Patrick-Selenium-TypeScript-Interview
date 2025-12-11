import { WebDriver, By, until } from 'selenium-webdriver';

export class LoginPage {
  private driver: WebDriver;
  
  // Locators
  private usernameInput = By.id('user-name');
  private passwordInput = By.id('password');
  private loginButton = By.id('login-button');

  constructor(driver: WebDriver) {
    this.driver = driver;
  }

  async navigateTo(url: string): Promise<void> {
    await this.driver.get(url);
  }

  async login(username: string, password: string): Promise<void> {
    await this.driver.wait(until.elementLocated(this.usernameInput), 10000);
    await this.driver.findElement(this.usernameInput).sendKeys(username);
    await this.driver.findElement(this.passwordInput).sendKeys(password);
    await this.driver.findElement(this.loginButton).click();
  }
}
