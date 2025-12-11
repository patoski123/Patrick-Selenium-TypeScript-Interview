// // src/step-definitions/shopping-cart.steps.ts
// import { Given, When, Then, Before, After, setDefaultTimeout } from '@cucumber/cucumber';
// import { expect } from 'chai';
// import { WebElement } from 'selenium-webdriver';
// import { WebDriverManager } from '../utils/WebDriverManager';
// import { LoginPage } from '../pages/LoginPage';
// import { ProductsPage } from '../pages/ProductsPage';
// import { CustomWorld } from '../world/custom-world';
// import { config } from '../utils/config';
// // Set default timeout for steps
// setDefaultTimeout(30000);
//
// Before(async function (this: CustomWorld) {
//   const driver = await this.initDriver();
//
//   const loginPage = new LoginPage(driver);
//   const productsPage = new ProductsPage(driver);
//
//   this.setState('loginPage', loginPage);
//   this.setState('productsPage', productsPage);
// });
//
// After(async function (this: CustomWorld) {
//   await WebDriverManager.quitDriver();
//   this.clearState();
// });
//
// /* =========================
//    Existing scenario steps
//    ========================= */
//
// Given('I navigate to the Sauce Demo website', async function (this: CustomWorld) {
//   const loginPage = this.getState<LoginPage>('loginPage')!;
//   await loginPage.navigateTo(config.baseUrl);
// });
//
// When(
//     'I login with username {string} and password {string}',
//     async function (this: CustomWorld, username: string, password: string) {
//       const loginPage = this.getState<LoginPage>('loginPage')!;
//       await loginPage.login(username, password);
//     }
// );
//
// Then('I should be on the products page', async function (this: CustomWorld) {
//   const productsPage = this.getState<ProductsPage>('productsPage')!;
//   const isOnProductsPage = await productsPage.isOnProductsPage();
//   expect(isOnProductsPage).to.be.true;
// });
//
// When('I select the highest price item without using sort', async function (this: CustomWorld) {
//   const productsPage = this.getState<ProductsPage>('productsPage')!;
//   const selectedItem: WebElement = await productsPage.findHighestPriceItem();
//   expect(selectedItem).to.not.be.null;
//
//   // store the WebElement in state for later use
//   this.setState('selectedItem', selectedItem);
// });
//
// When('I add the selected item to the cart', async function (this: CustomWorld) {
//   const productsPage = this.getState<ProductsPage>('productsPage')!;
//   const selectedItem = this.getState<WebElement>('selectedItem');
//
//   if (!selectedItem) {
//     throw new Error('No selected item found in world state');
//   }
//
//   await productsPage.addItemToCart(selectedItem);
// });
//
// Then('the item should be added to the cart successfully', async function (this: CustomWorld) {
//   const driver = await this.initDriver();
//   const productsPage = this.getState<ProductsPage>('productsPage')!;
//
//   // small wait for cart UI to update
//   await driver.sleep(1000);
//
//   const isInCart = await productsPage.isItemInCart();
//   expect(isInCart).to.be.true;
//
//   const cartCount = await productsPage.getCartItemCount();
//   expect(cartCount).to.equal(1);
// });
//
// /* ==========================================
//    New Cypress-style "highest priced item" flow
//    ========================================== */
//
// Given('I login as a {string} user', async function (this: CustomWorld, userType: string) {
//   const loginPage = this.getState<LoginPage>('loginPage')!;
//   const productsPage = this.getState<ProductsPage>('productsPage')!;
//
//   await loginPage.navigateTo(config.baseUrl);
//
//   const password = process.env.SAUCE_PASSWORD ?? 'secret_sauce';
//   await loginPage.login(userType, password);
//
//   const isOnProductsPage = await productsPage.isOnProductsPage();
//   expect(isOnProductsPage).to.be.true;
// });
//
// When(
//     'I add the selected highest priced item to the cart',
//     async function (this: CustomWorld) {
//       const productsPage = this.getState<ProductsPage>('productsPage')!;
//       await productsPage.addSelectedItemToCart();
//     }
// );
//
// // Given(
// //     'I select the {string} priced item on the page',
// //     async function (this: CustomWorld, position: string) {
// //       const productsPage = this.getState<ProductsPage>('productsPage')!;
// //       await productsPage.selectItemByPrice(position as any);
// //       // ProductsPage already stores selectedItemName internally,
// //       // so we do not need to add extra state here.
// //     }
// // );
//
// // Then('The item should be displayed in the cart', async function (this: CustomWorld) {
// //   const productsPage = this.getState<ProductsPage>('productsPage')!;
// //   await productsPage.openCart();
// //   await productsPage.assertSelectedItemInCart();
// // });
//
// Given(
//     'I select the {string} priced item on the page',
//     async function (this: CustomWorld, position: string) {
//       const productsPage = this.getState<ProductsPage>('productsPage')!;
//       await productsPage.selectItemByPrice(position as any);
//
//       const name = productsPage.getSelectedItemName();
//       this.setState('selectedItemName', name);
//     }
// );
//
// Then('The item should be displayed in the cart', async function (this: CustomWorld) {
//   const productsPage = this.getState<ProductsPage>('productsPage')!;
//   const itemName = this.getState<string>('selectedItemName')!;
//
//   await productsPage.openCart();
//   await productsPage.assertItemInCart(itemName);
// });

import { Given, Then, When, setDefaultTimeout } from "@cucumber/cucumber";
import { expect } from "chai";


import { type PricePosition } from "../pages/ProductsPage";
import { config } from "../utils/config";

import type { CustomWorld } from "../world/custom-world";
import type { WebElement } from "selenium-webdriver";

setDefaultTimeout(30000);

// ---------- Legacy scenario: highest price item without selectItemByPrice ----------

Given(
  "I navigate to the Sauce Demo website",
  async function (this: CustomWorld) {
    const loginPage = this.pages.login();
    await loginPage.navigateTo(config.baseUrl);
  },
);

When(
  "I login with username {string} and password {string}",
  async function (this: CustomWorld, username: string, password: string) {
    const loginPage = this.pages.login();
    await loginPage.login(username, password);
  },
);

Then("I should be on the products page", async function (this: CustomWorld) {
  const productsPage = this.pages.products();
  const isOnProductsPage = await productsPage.isOnProductsPage();
  expect(isOnProductsPage).to.be.true;
});

When(
  "I select the highest price item without using sort",
  async function (this: CustomWorld) {
    const productsPage = this.pages.products();
    const selectedItem: WebElement = await productsPage.findHighestPriceItem();
    expect(selectedItem).to.not.be.null;
  },
);

When("I add the selected item to the cart", async function (this: CustomWorld) {
  const productsPage = this.pages.products();
  const item = await productsPage.findHighestPriceItem();
  await productsPage.addItemToCart(item);
});

Then(
  "the item should be added to the cart successfully",
  async function (this: CustomWorld) {
    const productsPage = this.pages.products();

    const isInCart = await productsPage.isItemInCart();
    expect(isInCart).to.be.true;

    const cartCount = await productsPage.getCartItemCount();
    expect(cartCount).to.equal(1);
  },
);

// ---------- Cypress-equivalent scenario: selectItemByPrice ----------

Given(
  "I login as a {string} user",
  async function (this: CustomWorld, userType: string) {
    const loginPage = this.pages.login();
    const productsPage = this.pages.products();

    await loginPage.navigateTo(config.baseUrl);

    const password =
      process.env.SAUCE_PASSWORD ?? config.credentials.standardUser.password;

    await loginPage.login(userType, password);

    const isOnProductsPage = await productsPage.isOnProductsPage();
    expect(isOnProductsPage).to.be.true;
  },
);

Given(
  "I select the {string} priced item on the page",
  async function (this: CustomWorld, position: string) {
    const productsPage = this.pages.products();
    await productsPage.selectItemByPrice(position as PricePosition);
  },
);

When(
  "I add the selected highest priced item to the cart",
  async function (this: CustomWorld) {
    const productsPage = this.pages.products();
    await productsPage.addSelectedItemToCart();
  },
);

Then(
  "The item should be displayed in the cart",
  async function (this: CustomWorld) {
    const productsPage = this.pages.products();
    await productsPage.openCart();
    await productsPage.assertSelectedItemInCart();
  },
);
