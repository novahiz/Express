const { chromium } = require('playwright');

async function clickIfVisible(page, selector) {
  const locator = page.locator(selector).first();
  const visible = await locator.isVisible().catch(() => false);
  if (!visible) return false;
  await locator.click();
  return true;
}

async function main() {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (message) => {
    if (message.type() === 'error') {
      errors.push(`console:${message.text()}`);
    }
  });

  page.setDefaultTimeout(180_000);

  await page.goto('http://localhost:19006', { waitUntil: 'domcontentloaded', timeout: 180_000 });
  await page.waitForTimeout(3_000);

  await page.screenshot({ path: 'playwright-smoke-root.png', fullPage: true });

  // App starts on onboarding
  await clickIfVisible(page, 'text=Passer');

  for (let attempt = 0; attempt < 4; attempt += 1) {
    if (await clickIfVisible(page, 'text=Suivant')) {
      await page.waitForTimeout(800);
      continue;
    }
    if (await clickIfVisible(page, "text=C'est parti")) {
      await page.waitForTimeout(1200);
      break;
    }
    break;
  }

  await page.waitForTimeout(1200);

  // Welcome screen -> login
  await clickIfVisible(page, 'text=Se connecter');
  await page.waitForTimeout(1500);

  await page.waitForSelector('text=Mot de passe oublié');
  await page.screenshot({ path: 'playwright-smoke-login.png', fullPage: true });

  await page.click('text=Mot de passe oublié');
  await page.waitForSelector('text=Envoyer le code');
  await page.screenshot({ path: 'playwright-smoke-forgot.png', fullPage: true });

  if (errors.length) {
    console.log('SMOKE_WARN', JSON.stringify(errors.slice(0, 10), null, 2));
  } else {
    console.log('SMOKE_OK');
  }

  await browser.close();
}

main().catch((error) => {
  console.error('SMOKE_FAIL', error);
  process.exit(1);
});

