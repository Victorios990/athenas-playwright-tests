import { Page, expect } from '@playwright/test';

export class QuizPage {
  constructor(private page: Page) {}

  async verificarCarregado() {
    const temQuiz = await this.page.locator('.card-pergunta').isVisible().catch(() => false);
    return temQuiz;
  }

  async selecionarPrimeiraOpcao() {
    await this.page.locator('.btn-opcao').first().click();
    await expect(this.page.locator('.btn-opcao.selecionada')).toBeVisible();
  }

  async avancarPergunta() {
    await this.page.locator('.btn-responder:not([disabled])').click();
    await this.page.waitForLoadState('networkidle');
  }

  async responderTodas() {
    while (true) {
      const finalizado = await this.page.locator('.card-resultado').isVisible().catch(() => false);
      if (finalizado) break;
      await this.page.locator('.btn-opcao').first().click();
      await this.page.locator('.btn-responder:not([disabled])').click();
      await this.page.waitForTimeout(300);
    }
  }

  async reiniciar() {
    await this.page.locator('.btn-responder:has-text("Tentar Novamente")').click();
    await expect(this.page.locator('.card-pergunta')).toBeVisible({ timeout: 10000 });
  }

  get containerPergunta() { return this.page.locator('.card-pergunta'); }
  get opcoes() { return this.page.locator('.btn-opcao'); }
  get btnResponder() { return this.page.locator('.btn-responder'); }
  get cardResultado() { return this.page.locator('.card-resultado'); }
  get recompensaBanner() { return this.page.locator('.recompensa-banner'); }
  get progresso() { return this.page.locator('.progresso'); }
}
