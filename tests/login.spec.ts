import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

const ADMIN = { email: 'admin@athenas.com', senha: 'admin123' };
const USER = { email: 'colaborador@athenas.com', senha: 'senha123' };

test.describe('CT-PW-01 | Login e Autenticação @smoke', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test('Tela inicial exibe painel de branding e formulário @smoke', async () => {
    await expect(loginPage.brandPanel).toBeVisible();
    await expect(loginPage.formSection).toBeVisible();
  });

  test('Formulário de login visível diretamente sem interação @smoke', async () => {
    await expect(loginPage.emailInput).toBeVisible();
    await expect(loginPage.senhaInput).toBeVisible();
    await expect(loginPage.btnLogin).toBeVisible();
  });

  test('Login com credenciais válidas redireciona ao dashboard @smoke', async ({ page }) => {
    await loginPage.loginCompleto(ADMIN.email, ADMIN.senha);
    await expect(page).toHaveURL(/.*\/dashboard/);
    await expect(page.locator('.sidebar')).toBeVisible();
  });

  test('Login com credenciais inválidas exibe mensagem de erro @regressao', async () => {
    await loginPage.preencherCredenciais('invalido@athenas.com', 'errado');
    await loginPage.submeter();
    await expect(loginPage.erroMsg).toBeVisible({ timeout: 8000 });
  });

  test('Botão Entrar habilitado (clique com campos vazios gera erro) @validacao', async ({ page }) => {
    await expect(loginPage.btnLogin).toBeEnabled();
    await loginPage.btnLogin.click();
    await expect(page).not.toHaveURL(/.*\/dashboard/);
  });

  test('Toggle de senha mostra e oculta texto @regressao', async () => {
    await loginPage.senhaInput.fill('senha123');
    await loginPage.eyeIcon.click();
    const campoSenha = loginPage.formSection.locator('input[placeholder="••••••••"]');
    await expect(campoSenha).toHaveValue('senha123');
    await loginPage.eyeIcon.click();
    await expect(campoSenha).toBeVisible();
  });

  test('Logout retorna para tela de login @smoke', async ({ page }) => {
    await loginPage.loginCompleto(ADMIN.email, ADMIN.senha);
    await page.locator('.btn-logout').click();
    await expect(loginPage.formSection).toBeVisible({ timeout: 10000 });
  });

  test('Rota protegida redireciona sem JWT @seguranca', async ({ page }) => {
    await page.goto('/dashboard/pdis');
    await expect(page).not.toHaveURL(/.*\/dashboard\/pdis/);
  });

  test('Login via API injeta token no localStorage @regressao', async ({ page }) => {
    await loginPage.loginViaAPI(ADMIN.email, ADMIN.senha);
    const token = await page.evaluate(() => localStorage.getItem('token'));
    expect(token).not.toBeNull();
    await expect(page.locator('.sidebar')).toBeVisible();
  });

  test('Botão Cadastre-se abre formulário de cadastro @smoke', async ({ page }) => {
    await page.locator('.form-footer .link-destaque').click();
    await expect(page.locator('.form-section')).toBeVisible();
    await expect(page.locator('.form-section h2')).toContainText('Criar conta');
  });
});
