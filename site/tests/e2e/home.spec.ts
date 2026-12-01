import { test, expect } from '@playwright/test';

test('head tiene título, descripción, OG y JSON-LD Dentist', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Estética CHILSBEL · Clínica dental: servicios y precios');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /WhatsApp/);
  await expect(page.locator('meta[property="og:title"]')).toHaveCount(1);
  const ld = JSON.parse(await page.locator('script[type="application/ld+json"]').innerText());
  expect(ld['@type']).toBe('Dentist');
});

test('el enlace "Saltar al contenido" lleva a main', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Saltar al contenido' });
  await expect(skip).toBeFocused();
  await expect(skip).toHaveAttribute('href', '#main');
});

test('no carga Tailwind CDN, Google Fonts ni imágenes de Stitch', async ({ page }) => {
  const external: string[] = [];
  page.on('request', (r) => {
    const u = r.url();
    if (/cdn\.tailwindcss\.com|googleusercontent\.com|fonts\.googleapis\.com/.test(u)) external.push(u);
  });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  expect(external).toEqual([]);
});

test('sigue el orden de secciones de code.html', async ({ page }) => {
  await page.goto('/');
  const ids = await page.locator('main > section').evaluateAll((els) => els.map((e) => e.id));
  expect(ids).toEqual(['inicio', 'servicios', 'urgencias', 'nosotros', 'cita']);
  await expect(page.locator('footer#contacto')).toHaveCount(1);
});

test('hero: un solo h1 y dos acciones directas', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('h1')).toHaveText('Estética CHILSBEL');
  const hero = page.locator('#inicio');
  await expect(hero.getByRole('link', { name: 'Pedir cita por WhatsApp' })).toHaveAttribute('href', /^https:\/\/wa\.me\/5354668207/);
  await expect(hero.getByRole('link', { name: 'Ver servicios y precios' })).toHaveAttribute('href', '#servicios');
});

test('servicios: 14 tarjetas con precio y cita por WhatsApp', async ({ page }) => {
  await page.goto('/#servicios');
  const section = page.locator('#servicios');
  await expect(section.locator('.service')).toHaveCount(14);
  await expect(section.locator('#t-consulta .price')).toHaveText('Precio: $500 CUP');
  await expect(section.locator('#t-blanqueamiento .price')).toHaveText('Precio: $15,000 CUP');
  await expect(section.locator('#t-ortodoncia .price')).toHaveText('Precio en consulta');
  await expect(section.getByRole('link', { name: 'Pedir cita para Limpieza profunda con pulido' }))
    .toHaveAttribute('href', /Limpieza%20profunda/);
  await expect(section.locator('#t-urgencias').getByRole('link', { name: /Llamar ahora/ }))
    .toHaveAttribute('href', 'tel:+5354668207');
});

test('urgencias: botón de llamada en rojo de urgencia', async ({ page }) => {
  await page.goto('/');
  const btn = page.locator('#urgencias').getByRole('link', { name: /Llamar al 5466 8207/ });
  await expect(btn).toHaveAttribute('href', 'tel:+5354668207');
  await expect(btn).toHaveCSS('background-color', 'rgb(180, 35, 24)');
});

test('nosotros y el footer de contacto', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#nosotros h2')).toHaveText('Cuidado profesional para una sonrisa sana y bonita');
  const footer = page.locator('footer');
  await expect(footer).toContainText('Escríbenos y te indicamos cómo llegar');
  await expect(footer).toContainText(String(new Date().getFullYear()));
  await page.getByRole('link', { name: 'Privacidad' }).click();
  await expect(page.locator('h1')).toHaveText('Privacidad');
});
