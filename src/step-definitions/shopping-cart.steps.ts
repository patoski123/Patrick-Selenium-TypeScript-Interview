import { Given, Then, When } from '@cucumber/cucumber';
import { expect } from 'chai';

import { config } from '../utils/config';

import type { PricePosition } from '../pages/ProductsPage';
import type { CustomWorld } from '../world/custom-world';
import type { WebElement } from 'selenium-webdriver';

Given('I navigate to the Sauce Demo website', async function (this: CustomWorld) {
  const loginPage = this.pages.login();
  await loginPage.navigateTo(config.baseUrl);
});

When('I login with username {string} and password {string}', async function (this: CustomWorld, username: string, password: string) {
  const loginPage = this.pages.login();
  await loginPage.login(username, password);
});

Then('I should be on the products page', async function (this: CustomWorld) {
  const productsPage = this.pages.products();
  const isOnProductsPage = await productsPage.isOnProductsPage();
  expect(isOnProductsPage).to.be.true;
});

When('I select the highest price item without using sort', async function (this: CustomWorld) {
  const productsPage = this.pages.products();
  const selectedItem: WebElement = await productsPage.findHighestPriceItem();
  expect(selectedItem).to.not.be.null;
});

When('I add the selected item to the cart', async function (this: CustomWorld) {
  const productsPage = this.pages.products();
  const item = await productsPage.findHighestPriceItem();
  await productsPage.addItemToCart(item);
});

Then('the item should be added to the cart successfully', async function (this: CustomWorld) {
  const productsPage = this.pages.products();
  const isInCart = await productsPage.isItemInCart();
  expect(isInCart).to.be.true;

  const cartCount = await productsPage.getCartItemCount();
  expect(cartCount).to.equal(1);
});

Given('I login as a {string} user', async function (this: CustomWorld, userType: string) {
  const loginPage = this.pages.login();
  const productsPage = this.pages.products();

  await loginPage.navigateTo(config.baseUrl);
  const password = process.env.SAUCE_PASSWORD ?? config.credentials.standardUser.password;

  await loginPage.login(userType, password);

  const isOnProductsPage = await productsPage.isOnProductsPage();
  expect(isOnProductsPage).to.be.true;
});

Given('I select the {string} priced item on the page', async function (this: CustomWorld, position: string) {
  const productsPage = this.pages.products();
  const selectedName = await productsPage.selectItemByPrice(position as PricePosition);
  this.setState('selectedItemName', selectedName);
});

When('I add the selected highest priced item to the cart', async function (this: CustomWorld) {
  const productsPage = this.pages.products();
  await productsPage.addSelectedItemToCart();
});

Then('The item should be displayed in the cart', async function (this: CustomWorld) {
  const productsPage = this.pages.products();
  await productsPage.openCart();

  const selectedName = this.getState<string>('selectedItemName');
  await productsPage.assertItemInCart(selectedName);
});
