import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { EquilibrioPage } from '../pages/EquilibrioPage';

const ADMIN = { email: 'admin@athenas.com', senha: 'admin123' };

test.describe('CT-PW-06 | Equilíbrio (Roda da Vida) @regressao', () => {
  let dashboard: DashboardPage;
  let equilibrio: EquilibrioPage;

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.loginViaAPI(ADMIN.email, ADMIN.senha);
    dashboard = new DashboardPage(page);
    equilibrio = new EquilibrioPage(page);
    await dashboard.navigateTo('equilibrio');
    await page.waitForLoadState('networkidle');
  });

  test('Página carrega com título @smoke', async () => {
    await expect(equilibrio.pageHeader).toContainText('Equilíbrio');
  });

  test('Estado inicial: exibe estado vazio ou resultado @smoke', async () => {
    const temVazio = await equilibrio.estadoVazio.isVisible().catch(() => false);
    const temResultado = await equilibrio.resultadoLayout.isVisible().catch(() => false);
    expect(temVazio || temResultado).toBe(true);
  });

  test('Iniciar avaliação exibe 8 sliders @regressao', async ({ page }) => {
    await equilibrio.iniciarAvaliacao();
    const qtd = await equilibrio.sliders.count();
    expect(qtd).toBe(8);
  });

  test('Prévia de média geral exibida durante avaliação @regressao', async () => {
    await equilibrio.iniciarAvaliacao();
    await expect(equilibrio.mediaPreview).toBeVisible();
    await expect(equilibrio.mediaPreview).toContainText('Média geral');
  });

  test('Cancelar fecha formulário sem salvar @validacao', async () => {
    await equilibrio.iniciarAvaliacao();
    await equilibrio.cancelarAvaliacao();
    await expect(equilibrio.avaliacaoContainer).not.toBeVisible();
  });

  test('Salvar avaliação exibe radar chart @regressao @smoke', async () => {
    await equilibrio.iniciarAvaliacao();
    await equilibrio.salvarAvaliacao();
    await expect(equilibrio.radarCanvas).toBeVisible({ timeout: 10000 });
  });

  test('Resultado exibe 8 barras de dimensões @regressao', async () => {
    await equilibrio.garantirResultadoDisponivel();
    const barras = await equilibrio.dimensaoBarras.count();
    expect(barras).toBe(8);
  });

  test('Média geral é exibida na tela de resultado @regressao', async () => {
    await equilibrio.garantirResultadoDisponivel();
    await expect(equilibrio.mediaGeral).toBeVisible();
  });

  test('Botão Refazer avaliação disponível após primeira avaliação @regressao', async ({ page }) => {
    await equilibrio.garantirResultadoDisponivel();
    await expect(page.locator('.btn-nova')).toBeVisible();
  });
});
