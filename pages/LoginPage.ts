import { Page, expect } from '@playwright/test';

export class LoginPage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('/');
    await this.page.waitForLoadState('networkidle');
  }

  async preencherCredenciais(email: string, senha: string) {
    await this.emailInput.fill(email);
    await this.senhaInput.fill(senha);
  }

  async submeter() {
    await this.btnLogin.click();
    await this.page.waitForLoadState('networkidle');
  }

  async loginCompleto(email: string, senha: string) {
    await this.goto();
    await expect(this.formSection).toBeVisible();
    await this.preencherCredenciais(email, senha);
    await this.submeter();
    await expect(this.page.locator('.sidebar')).toBeVisible({ timeout: 15000 });
  }

  async loginViaAPI(email: string, senha: string) {
    const response = await this.page.request.post('http://localhost:3000/api/login', {
      data: { email, senha },
    });
    const body = await response.json();
    await this.page.goto('/');
    await this.page.evaluate(({ token, usuario }) => {
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(usuario));
    }, { token: body.token, usuario: body.user });
    await this.page.goto('/dashboard/home');
    await expect(this.page.locator('.sidebar')).toBeVisible({ timeout: 15000 });
  }

  get formSection() { return this.page.locator('.form-section').first(); }
  get erroMsg()     { return this.formSection.locator('.error-msg'); }
  get btnLogin()    { return this.formSection.locator('.btn-primary'); }
  get emailInput()  { return this.formSection.locator('input[type="email"]'); }
  get senhaInput()  { return this.formSection.locator('input[placeholder="••••••••"]'); }
  get eyeIcon()     { return this.formSection.locator('.eye-icon'); }
  get brandPanel()  { return this.page.locator('.brand-panel'); }
}
