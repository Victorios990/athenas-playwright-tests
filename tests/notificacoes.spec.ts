import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';

const ADMIN = { email: 'admin@athenas.com', senha: 'admin123' };

test.describe('CT-PW-08 | Notificações @regressao', () => {
  let dashboard: DashboardPage;

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.loginViaAPI(ADMIN.email, ADMIN.senha);
    dashboard = new DashboardPage(page);
    await expect(page.locator('.sidebar')).toBeVisible();
  });

  test('Sino de notificações visível no header @smoke', async () => {
    await expect(dashboard.notifBell).toBeVisible();
  });

  test('Clicar no sino abre dropdown @smoke', async () => {
    await dashboard.abrirNotificacoes();
    await expect(dashboard.notifDropdown).toBeVisible();
  });

  test('Dropdown exibe cabeçalho "Notificações" @regressao', async ({ page }) => {
    await dashboard.abrirNotificacoes();
    await expect(page.locator('.notif-dropdown-header')).toContainText('Notificações');
  });

  test('Dropdown exibe lista ou estado vazio @regressao', async ({ page }) => {
    await dashboard.abrirNotificacoes();
    const temItens = await page.locator('.notif-item').count() > 0;
    const temVazio = await page.locator('.notif-vazia').isVisible().catch(() => false);
    expect(temItens || temVazio).toBe(true);
  });

  test('Itens não lidos possuem classe CSS "nao-lida" @visualizacao', async ({ page }) => {
    await dashboard.abrirNotificacoes();
    const naoLidas = await page.locator('.notif-item.nao-lida').count();
    const badge = await dashboard.notifBadge.isVisible().catch(() => false);
    if (badge) {
      expect(naoLidas).toBeGreaterThan(0);
    }
  });

  test('Marcar todas como lidas remove o badge @regressao', async ({ page }) => {
    await dashboard.marcarTodasNotificacoesLidas();
    await page.waitForTimeout(1000);
    const temBadge = await dashboard.notifBadge.isVisible().catch(() => false);
    expect(temBadge).toBe(false);
  });

  test('Segundo clique no sino fecha o dropdown (toggle) @regressao', async () => {
    await dashboard.abrirNotificacoes();
    await expect(dashboard.notifDropdown).toBeVisible();
    await dashboard.fecharNotificacoes();
    await expect(dashboard.notifDropdown).not.toBeVisible();
  });

  test('Badge exibe número positivo de não lidas @visualizacao', async ({ page }) => {
    const temBadge = await dashboard.notifBadge.isVisible().catch(() => false);
    if (temBadge) {
      const texto = await dashboard.notifBadge.textContent();
      const num = parseInt(texto || '0');
      expect(num).toBeGreaterThan(0);
    }
  });
});
