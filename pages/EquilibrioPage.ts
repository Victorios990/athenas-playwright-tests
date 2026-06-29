import { Page, expect } from '@playwright/test';

export class EquilibrioPage {
  constructor(private page: Page) {}

  async iniciarAvaliacao() {
    await this.page.evaluate(() => (document.querySelector('.btn-nova') as HTMLElement)?.click());
    await expect(this.page.locator('.avaliacao-container')).toBeVisible({ timeout: 8000 });
  }

  async salvarAvaliacao() {
    await this.page.evaluate(() => (document.querySelector('.btn-salvar') as HTMLElement)?.click());
    await this.page.waitForLoadState('networkidle');
  }

  async cancelarAvaliacao() {
    await this.page.evaluate(() => (document.querySelector('.btn-cancelar') as HTMLElement)?.click());
  }

  async temResultado() {
    return this.page.locator('.resultado-layout').isVisible().catch(() => false);
  }

  async garantirResultadoDisponivel() {
    const tem = await this.temResultado();
    if (!tem) {
      await this.iniciarAvaliacao();
      await this.salvarAvaliacao();
      await expect(this.page.locator('.resultado-layout')).toBeVisible({ timeout: 10000 });
    }
  }

  get pageHeader() { return this.page.locator('.page-header h2'); }
  get estadoVazio() { return this.page.locator('.estado-vazio'); }
  get avaliacaoContainer() { return this.page.locator('.avaliacao-container'); }
  get sliders() { return this.page.locator('.slider'); }
  get mediaPreview() { return this.page.locator('.media-preview'); }
  get radarCanvas() { return this.page.locator('canvas'); }
  get resultadoLayout() { return this.page.locator('.resultado-layout'); }
  get dimensaoBarras() { return this.page.locator('.dimensao-barra'); }
  get mediaGeral() { return this.page.locator('.media-geral'); }
}
