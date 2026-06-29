import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { FisicoPage } from '../pages/FisicoPage';

const ADMIN = { email: 'admin@athenas.com', senha: 'admin123' };

test.describe('CT-PW-05 | Módulo Físico @regressao', () => {
  let dashboard: DashboardPage;
  let fisico: FisicoPage;

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.loginViaAPI(ADMIN.email, ADMIN.senha);
    dashboard = new DashboardPage(page);
    fisico = new FisicoPage(page);
    await dashboard.navigateTo('fisico');
    await page.waitForLoadState('networkidle');
  });

  test('Página Físico carrega com abas @smoke', async ({ page }) => {
    await expect(page.locator('.page-container')).toBeVisible();
    await expect(fisico.abas).toBeVisible();
    const qtdAbas = await page.locator('.aba').count();
    expect(qtdAbas).toBeGreaterThanOrEqual(3);
  });

  test('Aba Conteúdos exibe cards @smoke', async ({ page }) => {
    await fisico.clicarAba('Conteúdos');
    await expect(page.locator('.conteudos-grid')).toBeVisible();
    const cards = await page.locator('.conteudo-card').count();
    expect(cards).toBeGreaterThan(0);
  });

  test('Aba IMC exibe calculadora @smoke', async ({ page }) => {
    await fisico.clicarAba('IMC');
    await expect(page.locator('.imc-form-card')).toBeVisible();
    await expect(page.locator('.btn-calcular')).toBeVisible();
  });

  test('Calcular IMC peso normal exibe resultado @regressao', async () => {
    await fisico.calcularIMC('70', '1.75');
    await expect(fisico.imcNumero).toBeVisible();
    await expect(fisico.imcClassificacao).toBeVisible();
  });

  test('IMC calculado é número válido @validacao', async ({ page }) => {
    await fisico.calcularIMC('70', '1.75');
    const texto = await fisico.imcNumero.textContent();
    const valor = parseFloat(texto || '0');
    expect(valor).toBeGreaterThan(10);
    expect(valor).toBeLessThan(60);
  });

  test('Barra de IMC renderizada após cálculo @regressao', async () => {
    await fisico.calcularIMC('70', '1.75');
    await expect(fisico.imcBarraWrapper).toBeVisible();
  });

  test('Tabela de classificação IMC presente @regressao', async ({ page }) => {
    await fisico.clicarAba('IMC');
    await expect(fisico.tabelaClassificacao).toBeVisible();
    const linhas = await page.locator('.classif-row').count();
    expect(linhas).toBeGreaterThanOrEqual(4);
  });

  test('Registrar atividade adiciona à lista @regressao @crud', async ({ page }) => {
    await fisico.registrarAtividade('Caminhada', '30', '200');
    await expect(fisico.atividadeCard.first()).toBeVisible({ timeout: 10000 });
    await expect(fisico.atividadeCard.first()).toContainText('Caminhada');
  });

  test('Aba Dispositivo exibe cards de integração @smoke', async ({ page }) => {
    await fisico.clicarAba('Dispositivo');
    await expect(fisico.dispositivosGrid).toBeVisible();
    const cards = await page.locator('.dispositivo-card').count();
    expect(cards).toBeGreaterThanOrEqual(2);
  });

  test('Botão Google Fit visível quando desconectado @seguranca', async () => {
    await fisico.clicarAba('Dispositivo');
    await expect(fisico.btnGoogleFit).toBeVisible();
  });
});
