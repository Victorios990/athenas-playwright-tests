import { Page, expect } from '@playwright/test';

export class DashboardPage {
  constructor(private page: Page) {}

  async navigateTo(rota: string) {
    await this.page.goto(`/dashboard/${rota}`);
    await this.page.waitForLoadState('networkidle');
  }

  async logout() {
    await this.page.locator('.btn-logout').click();
    await expect(this.page.locator('.form-section')).toBeVisible({ timeout: 10000 });
  }

  async abrirNotificacoes() {
    await this.page.locator('.notif-bell').click();
    await expect(this.page.locator('.notif-dropdown')).toBeVisible();
  }

  async fecharNotificacoes() {
    await this.page.locator('.notif-bell').click();
    await expect(this.page.locator('.notif-dropdown')).not.toBeVisible();
  }

  async marcarTodasNotificacoesLidas() {
    await this.abrirNotificacoes();
    const btn = this.page.locator('.notif-dropdown-header button');
    if (await btn.isVisible()) {
      await btn.click();
      await this.page.waitForLoadState('networkidle');
    }
  }

  get sidebar() { return this.page.locator('.sidebar'); }
  get userGreeting() { return this.page.locator('.user-greeting'); }
  get notifBell() { return this.page.locator('.notif-bell'); }
  get notifBadge() { return this.page.locator('.notif-badge'); }
  get notifDropdown() { return this.page.locator('.notif-dropdown'); }
  get btnLogout() { return this.page.locator('.btn-logout'); }
}
