// src/pages/ProductsPage.ts
import { By } from "selenium-webdriver";

import { BasePage } from "./BasePage";

import type { WebDriver, WebElement } from "selenium-webdriver";


export type PricePosition =
  | "lowest"
  | "second-lowest"
  | "second-highest"
  | "highest"
  | number;

export class ProductsPage extends BasePage {
  // Locators
  private readonly inventoryContainer = By.className("inventory_container");
  private readonly inventoryItems = By.className("inventory_item");
  private readonly itemPrice = By.className("inventory_item_price");
  private readonly addToCartButton = By.css('button[data-test^="add-to-cart"]');
  private readonly shoppingCartBadge = By.className("shopping_cart_badge");
  private readonly itemName = By.className("inventory_item_name");
  private readonly itemImageFleece = By.css(
    '[data-test="inventory-item-sauce-labs-fleece-jacket-img"]',
  );
  private readonly removeButton = By.css('[data-test="remove"]');
  private readonly shoppingCartLink = By.css(
    '[data-test="shopping-cart-link"]',
  );

  // Selected item name (SharedState equivalent)
  private selectedItemName?: string;

  constructor(driver: WebDriver) {
    super(driver);
  }

  async waitForPageLoad(): Promise<void> {
    await this.waits.waitForLocated(this.inventoryContainer, 10000);
  }

  async isOnProductsPage(): Promise<boolean> {
    try {
      await this.waitForPageLoad();
      return true;
    } catch {
      return false;
    }
  }

  // ========= Generic helpers =========

  private async getInventoryItems(): Promise<WebElement[]> {
    await this.waitForPageLoad();
    return this.driver.findElements(this.inventoryItems);
  }

  private async getPriceForItem(item: WebElement): Promise<number> {
    const priceElement = await item.findElement(this.itemPrice);
    const priceText = await priceElement.getText();
    return parseFloat(priceText.replace(/[^0-9.]/g, ""));
  }

  private resolveIndex(position: PricePosition, length: number): number {
    if (typeof position === "number") {
      return position > 0 ? position - 1 : length + position;
    }

    const map: Record<string, number> = {
      lowest: 0,
      "second-lowest": 1,
      "second-highest": length - 2,
      highest: length - 1,
    };

    return map[position.toLowerCase()];
  }

  // ========= Cypress-equivalent behaviour =========

  async selectItemByPrice(position: PricePosition = "highest"): Promise<void> {
    const items = await this.getInventoryItems();

    if (!items.length) {
      throw new Error("No items found on the page");
    }

    const pricedItems: { element: WebElement; price: number }[] = [];

    for (const item of items) {
      const price = await this.getPriceForItem(item);
      pricedItems.push({ element: item, price });
    }

    pricedItems.sort((a, b) => a.price - b.price);

    const index = this.resolveIndex(position, pricedItems.length);

    if (index < 0 || index >= pricedItems.length) {
      throw new Error(
        `Position ${position} is out of bounds. Only ${pricedItems.length} items available.`,
      );
    }

    const selected = pricedItems[index].element;

    // Store selected item name
    const nameElement = await selected.findElement(this.itemName);
    this.selectedItemName = (await nameElement.getText()).trim();
    console.log(
      `Selected item by price (${position}): ${this.selectedItemName}`,
    );

    const image = await selected.findElement(this.itemImageFleece);
    await this.actions.clickElement(image, true);
    await this.waits.waitForLocated(this.addToCartButton, 5000);
  }

  async addSelectedItemToCart(): Promise<void> {
    const addButton = await this.waits.waitForLocated(this.addToCartButton);
    await this.actions.clickElement(addButton, true);
    await this.waits.waitForLocated(this.removeButton, 5000);
  }

  async openCart(): Promise<void> {
    const cartLink = await this.waits.waitForLocated(this.shoppingCartLink);
    await this.actions.clickElement(cartLink, true);
  }

  getSelectedItemName(): string | undefined {
    return this.selectedItemName;
  }

  async assertItemInCart(itemName: string): Promise<void> {
    const locator = By.xpath(
      `//*[@data-test="inventory-item-name" and normalize-space(text())="${itemName}"]`,
    );

    const item = await this.waits.waitForLocated(locator, 60000);
    await this.waits.waitForVisibleElement(item, 5000);
    console.log(`Found item in cart: ${itemName}`);
  }

  async assertSelectedItemInCart(): Promise<void> {
    if (!this.selectedItemName) {
      throw new Error("No selected item stored to assert in cart");
    }
    await this.assertItemInCart(this.selectedItemName);
  }

  // ========= Existing helpers (legacy scenario) =========

  async findHighestPriceItem(): Promise<WebElement> {
    await this.waitForPageLoad();

    const items = await this.driver.findElements(this.inventoryItems);
    let highestPrice = 0;
    let highestPriceItem: WebElement | null = null;

    for (const item of items) {
      const priceElement = await item.findElement(this.itemPrice);
      const priceText = await priceElement.getText();
      const price = parseFloat(priceText.replace("$", ""));

      if (price > highestPrice) {
        highestPrice = price;
        highestPriceItem = item;
      }
    }

    if (!highestPriceItem) {
      throw new Error("No items found on the page");
    }

    console.log(`Highest price found (legacy helper): $${highestPrice}`);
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
      return Number.parseInt(count, 10);
    } catch {
      return 0;
    }
  }

  async isItemInCart(): Promise<boolean> {
    const count = await this.getCartItemCount();
    return count > 0;
  }
}
