import { test, expect } from '@playwright/test';

test('head tiene título, descripción, OG y JSON-LD Dentist', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Clínica estomatológica CHILSBEL · Odontología general y estética');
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

test('no carga Tailwind CDN ni imágenes de Stitch', async ({ page }) => {
  const external: string[] = [];
  page.on('request', (r) => {
    const u = r.url();
    if (u.includes('cdn.tailwindcss.com') || u.includes('googleusercontent.com')) external.push(u);
  });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  expect(external).toEqual([]);
});

test('hero: un solo h1 y dos acciones directas', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('h1')).toHaveText('Clínica estomatológica CHILSBEL');
  const hero = page.locator('#inicio');
  await expect(hero.getByRole('link', { name: 'Pedir cita por WhatsApp' })).toHaveAttribute('href', /^https:\/\/wa\.me\/5354668207/);
  await expect(hero.getByRole('link', { name: /Llamar al 5466 8207/ })).toHaveAttribute('href', 'tel:+5354668207');
});

test('tratamientos: 3 familias, 8 desplegables visibles sin animación', async ({ page }) => {
  await page.goto('/#tratamientos');
  const section = page.locator('#tratamientos');
  await expect(section.locator('h3')).toHaveText(['Cuidado y prevención', 'Estética de la sonrisa', 'Tratamientos especializados']);
  await expect(section.locator('details')).toHaveCount(8);
  const first = section.locator('details').first();
  await expect(first).toBeVisible();
  await first.locator('summary').click();
  await expect(first.getByRole('link', { name: 'Pedir cita por WhatsApp' })).toHaveAttribute('href', /Limpieza%20profunda/);
});

test('urgencias: botón de llamada en rojo de urgencia', async ({ page }) => {
  await page.goto('/');
  const btn = page.locator('#urgencias').getByRole('link', { name: /Llamar al 5466 8207/ });
  await expect(btn).toHaveAttribute('href', 'tel:+5354668207');
  await expect(btn).toHaveCSS('background-color', 'rgb(180, 35, 24)');
});

test('la clínica y preguntas frecuentes existen y el FAQ es desplegable', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#clinica h2')).toHaveText('Cómo trabajamos');
  const faq = page.locator('#preguntas details');
  expect(await faq.count()).toBeGreaterThanOrEqual(4);
  await faq.first().locator('summary').click();
  await expect(faq.first()).toHaveAttribute('open', '');
});

test('cómo llegar muestra alternativa si no hay dirección y el footer tiene año actual', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#llegar h2')).toHaveText('Cómo llegar');
  await expect(page.locator('#llegar')).toContainText('Escríbenos y te indicamos cómo llegar');
  await expect(page.locator('footer')).toContainText(String(new Date().getFullYear()));
  await page.getByRole('link', { name: 'Privacidad' }).click();
  await expect(page.locator('h1')).toHaveText('Privacidad');
});
