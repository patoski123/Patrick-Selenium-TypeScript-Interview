import { By, until } from 'selenium-webdriver';

import type { WebDriver, WebElement } from 'selenium-webdriver';

export class ProductsPage {
  private driver: WebDriver;

  // Locators
  private inventoryContainer = By.className('inventory_container');
  private inventoryItems = By.className('inventory_item');
  private itemPrice = By.className('inventory_item_price');
  private addToCartButton = By.css('button[data-test^="add-to-cart"]');
  private shoppingCartBadge = By.className('shopping_cart_badge');

  constructor(driver: WebDriver) {
    this.driver = driver;
  }

  async waitForPageLoad(): Promise<void> {
    await this.driver.wait(until.elementLocated(this.inventoryContainer), 10000);
  }

  async isOnProductsPage(): Promise<boolean> {
    try {
      await this.driver.wait(until.elementLocated(this.inventoryContainer), 10000);
      return true;
    } catch (error) {
      return false;
    }
  }

  async findHighestPriceItem(): Promise<WebElement> {
    await this.waitForPageLoad();

    const items = await this.driver.findElements(this.inventoryItems);
    let highestPrice = 0;
    let highestPriceItem: WebElement | null = null;

    for (const item of items) {
      const priceElement = await item.findElement(this.itemPrice);
      const priceText = await priceElement.getText();

      // Remove $ and convert to number
      const price = parseFloat(priceText.replace('$', ''));

      if (price > highestPrice) {
        highestPrice = price;
        highestPriceItem = item;
      }
    }

    if (!highestPriceItem) {
      throw new Error('No items found on the page');
    }

    console.log(`Highest price found: $${highestPrice}`);
    return highestPriceItem;
  }

  async addItemToCart(item: WebElement): Promise<void> {
    const addButton = await item.findElement(this.addToCartButton);
    await addButton.click();
  }

  async getCartItemCount(): Promise<number> {
    try {
      const badge = await this.driver.findElement(this.shoppingCartBadge);
      const count = await badge.getText();
      return parseInt(count, 10);
    } catch (error) {
      return 0;
    }
  }

  async isItemInCart(): Promise<boolean> {
    const count = await this.getCartItemCount();
    return count > 0;
  }
}
