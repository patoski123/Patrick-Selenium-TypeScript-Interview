import { Before, After } from '@cucumber/cucumber';
import { CustomWorld } from '../world/custom-world';
import { WebDriverManager } from '../utils/WebDriverManager';

Before(async function (this: CustomWorld) {
    await this.initDriver();
});

After(async function (this: CustomWorld) {
    await WebDriverManager.quitDriver();
    this.clearState();
});
