import { test, expect } from '@playwright/test';
import path from 'path';

const SHOTS_DIR = path.join(__dirname, '..', 'screenshots');

test('landing page renders and screenshots', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto('/');

  await expect(
    page.getByRole('heading', { name: /FIFA Open World Cup/i }).first()
  ).toBeVisible();
  await page.screenshot({
    path: path.join(SHOTS_DIR, '00-landing.png'),
    fullPage: true,
  });
});

test('simulation hub renders and screenshots', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto('/simulation');

  await expect(
    page.getByRole('heading', { name: /Choose how to simulate/i })
  ).toBeVisible();
  await page.screenshot({
    path: path.join(SHOTS_DIR, '01-simulation-hub.png'),
    fullPage: true,
  });
});

test('seeded simulator page renders and screenshots', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto('/simulation/seed');

  await expect(
    page.getByRole('heading', { name: /FIFA Open World Cup Simulator/i })
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: /Simulate/i }).first()
  ).toBeVisible();
  await page.screenshot({
    path: path.join(SHOTS_DIR, '02-seeded-simulator.png'),
    fullPage: true,
  });
});

test('monte carlo page renders and screenshots', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto('/simulation/monte-carlo');

  await expect(
    page.getByRole('heading', { name: /Run the World Cup/i })
  ).toBeVisible();
  await page.screenshot({
    path: path.join(SHOTS_DIR, '03-monte-carlo.png'),
    fullPage: true,
  });
});
