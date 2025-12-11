import { By, until } from "selenium-webdriver";

import type { WebDriver, WebElement } from "selenium-webdriver";

export type PricePosition =
  | "lowest"
  | "second-lowest"
  | "second-highest"
  | "highest"
  | number;

export class ProductsPage {
  private driver: WebDriver;

  private inventoryContainer = By.className("inventory_container");
  private inventoryItems = By.className("inventory_item");
  private itemPrice = By.className("inventory_item_price");
  private addToCartButton = By.css('button[data-test^="add-to-cart"]');
  private shoppingCartBadge = By.className("shopping_cart_badge");
  private itemName = By.className("inventory_item_name");
  private itemImageFleece = By.css(
    '[data-test="inventory-item-sauce-labs-fleece-jacket-img"]',
  );
  private removeButton = By.css('[data-test="remove"]');
  private shoppingCartLink = By.css('[data-test="shopping-cart-link"]');

  // Selected item name (SharedState equivalent)
  private selectedItemName?: string;

  constructor(driver: WebDriver) {
    this.driver = driver;
  }

  async waitForPageLoad(): Promise<void> {
    await this.driver.wait(
      until.elementLocated(this.inventoryContainer),
      10000,
    );
  }

  async isOnProductsPage(): Promise<boolean> {
    try {
      await this.driver.wait(
        until.elementLocated(this.inventoryContainer),
        10000,
      );
      return true;
    } catch (error) {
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
    // Remove non-numeric except dot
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

  private async clickElement(element: WebElement): Promise<void> {
    try {
      // First try normal WebDriver click
      await element.click();
    } catch (err) {
      // Fallback: scroll into view and click via JS (helps Safari a lot)
      await this.driver.executeScript(
        'arguments[0].scrollIntoView({block: "center", inline: "center"});',
        element,
      );
      await this.driver.sleep(200);
      await this.driver.executeScript("arguments[0].click();", element);
    }
  }

  // ========= Cypress-equivalent behaviour =========

  /**
   * Equivalent to: cy.addItemByPrice(position)
   * - Sorts items by price
   * - Chooses index based on position ("highest", "lowest", etc.)
   * - Stores the item name (SharedState equivalent)
   * - Clicks the item image to go to the detail page
   */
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

    // Sort ascending
    pricedItems.sort((a, b) => a.price - b.price);

    const index = this.resolveIndex(position, pricedItems.length);

    if (index < 0 || index >= pricedItems.length) {
      throw new Error(
        `Position ${position} is out of bounds. Only ${pricedItems.length} items available.`,
      );
    }

    const selected = pricedItems[index].element;

    // Store selected item name (like SharedState.set('selectedItemName'))
    const nameElement = await selected.findElement(this.itemName);
    this.selectedItemName = (await nameElement.getText()).trim();
    console.log(
      `Selected item by price (${position}): ${this.selectedItemName}`,
    );

    // Click image to open detail page
    const image = await selected.findElement(this.itemImageFleece);
    await this.clickElement(image);

    // Wait for "add to cart" button on the page
    await this.driver.wait(until.elementLocated(this.addToCartButton), 5000);
  }

  async addSelectedItemToCart(): Promise<void> {
    const addButton = await this.driver.findElement(this.addToCartButton);
    await this.clickElement(addButton);
    await this.driver.wait(until.elementLocated(this.removeButton), 5000);
  }

  async openCart(): Promise<void> {
    const cartLink = await this.driver.findElement(this.shoppingCartLink);
    await this.clickElement(cartLink);
  }

  /**
   * Getter so steps / CustomWorld can read the selected name
   * and store it in shared state if needed.
   */
  getSelectedItemName(): string | undefined {
    return this.selectedItemName;
  }

  /**
   * Assert a specific item name is present in the cart.
   * Useful when the name comes from CustomWorld state.
   */
  async assertItemInCart(itemName: string): Promise<void> {
    const locator = By.xpath(
      `//*[@data-test="inventory-item-name" and normalize-space(text())="${itemName}"]`,
    );

    const item = await this.driver.wait(until.elementLocated(locator), 60000);
    await this.driver.wait(until.elementIsVisible(item), 5000);
    console.log(`Found item in cart: ${itemName}`);
  }

  /**
   * Backwards-compatible: uses the stored selectedItemName.
   */
  async assertSelectedItemInCart(): Promise<void> {
    if (!this.selectedItemName) {
      throw new Error("No selected item stored to assert in cart");
    }
    await this.assertItemInCart(this.selectedItemName);
  }

  // ========= Existing helpers (kept, still usable) =========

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
