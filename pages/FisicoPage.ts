import { Page, expect } from '@playwright/test';

export class FisicoPage {
  constructor(private page: Page) {}

  async clicarAba(nome: string) {
    await this.page.locator(`.aba:has-text("${nome}")`).click();
    await this.page.waitForLoadState('networkidle');
  }

  async calcularIMC(peso: string, altura: string) {
    await this.clicarAba('IMC');
    await this.page.locator('input[placeholder="Ex: 70"]').fill(peso);
    await this.page.locator('input[placeholder="Ex: 1.75"]').fill(altura);
    await this.page.locator('.btn-calcular').click();
    await expect(this.page.locator('.imc-resultado')).toBeVisible({ timeout: 8000 });
  }

  async registrarAtividade(tipo: string, duracao: string, calorias: string) {
    await this.clicarAba('Minha Atividade');
    await this.page.evaluate(() => (document.querySelector('.btn-add') as HTMLElement)?.click());
    await expect(this.page.locator('.form-atividade')).toBeVisible();
    await this.page.locator('select').selectOption({ label: tipo });
    await this.page.locator('input[placeholder="Ex: 30"]').fill(duracao);
    await this.page.locator('input[placeholder="Ex: 250"]').fill(calorias);
    await this.page.evaluate(() => (document.querySelector('.btn-salvar') as HTMLElement)?.click());
    await this.page.waitForLoadState('networkidle');
  }

  get abas() { return this.page.locator('.abas'); }
  get imcResultado() { return this.page.locator('.imc-resultado'); }
  get imcNumero() { return this.page.locator('.imc-numero'); }
  get imcClassificacao() { return this.page.locator('.imc-classificacao'); }
  get imcBarraWrapper() { return this.page.locator('.imc-barra-wrapper'); }
  get tabelaClassificacao() { return this.page.locator('.tabela-classificacao'); }
  get atividadeCard() { return this.page.locator('.atividade-card'); }
  get dispositivosGrid() { return this.page.locator('.dispositivos-grid'); }
  get btnGoogleFit() { return this.page.locator('.btn-dispositivo.google'); }
}
