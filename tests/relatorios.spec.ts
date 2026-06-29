import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';

const ADMIN = { email: 'admin@athenas.com', senha: 'admin123' };
const USER = { email: 'fernanda.oliveira@athenas.com', senha: 'Athenas@2026' };

test.describe('CT-PW-07 | Relatórios (ADMIN) @regressao', () => {
  let dashboard: DashboardPage;

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.loginViaAPI(ADMIN.email, ADMIN.senha);
    dashboard = new DashboardPage(page);
    await dashboard.navigateTo('relatorios');
    await expect(page.locator('.relatorios-grid')).toBeVisible({ timeout: 15000 });
  });

  test('Página carrega com 6 cards @smoke', async ({ page }) => {
    const cards = await page.locator('.relatorio-card').count();
    expect(cards).toBe(6);
  });

  test('Card Usuários exibe total, ativos e pendentes @regressao', async ({ page }) => {
    const card = page.locator('.relatorio-card.azul');
    await expect(card.locator('h3')).toContainText('Usuários');
    await expect(card.locator('.card-numero-principal')).toBeVisible();
    await expect(card.locator('text=Ativos')).toBeVisible();
    await expect(card.locator('text=Pendentes')).toBeVisible();
  });

  test('Card PDIs exibe barras por status @regressao', async ({ page }) => {
    const card = page.locator('.relatorio-card.verde');
    await expect(card.locator('.pdi-barras')).toBeVisible();
    await expect(card.getByText('A Fazer')).toBeVisible();
    await expect(card.getByText('Em Andamento')).toBeVisible();
  });

  test('Card Cursos exibe progresso médio @regressao', async ({ page }) => {
    const card = page.locator('.relatorio-card.roxo');
    await expect(card.locator('.card-metricas')).toBeVisible();
    await expect(card.getByText('Progresso médio')).toBeVisible();
  });

  test('Card Feedbacks exibe contagem do mês @regressao', async ({ page }) => {
    const card = page.locator('.relatorio-card.amarelo');
    await expect(card.locator('.card-numero-principal')).toBeVisible();
    await expect(card.getByText('este mês')).toBeVisible();
  });

  test('Card Roda da Vida exibe média geral @regressao', async ({ page }) => {
    const card = page.locator('.relatorio-card.turquesa');
    await expect(card.locator('.gauge-valor')).toBeVisible();
    await expect(card.getByText('média geral')).toBeVisible();
  });

  test('Card Suporte exibe abertos e resolvidos @regressao', async ({ page }) => {
    const card = page.locator('.relatorio-card.cinza');
    await expect(card.locator('.card-numero-principal')).toBeVisible();
    await expect(card.getByText('Abertos')).toBeVisible();
    await expect(card.getByText('Resolvidos')).toBeVisible();
  });

  test('Botão Atualizar recarrega dados @regressao', async ({ page }) => {
    await page.locator('.btn-refresh').click();
    await expect(page.locator('.relatorios-grid')).toBeVisible({ timeout: 10000 });
  });

  test('Timestamp última atualização é exibido @regressao', async ({ page }) => {
    await expect(page.locator('.ultima-atualizacao')).toBeVisible();
  });

  test('Colaborador é bloqueado pelo AdminGuard @seguranca', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.loginViaAPI(USER.email, USER.senha);
    await page.goto('/dashboard/relatorios');
    await page.waitForTimeout(2000);
    const temGrid = await page.locator('.relatorios-grid').isVisible().catch(() => false);
    expect(temGrid).toBe(false);
  });
});
