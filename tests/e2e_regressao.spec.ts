import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { QuizPage } from '../pages/QuizPage';
import { FisicoPage } from '../pages/FisicoPage';
import { EquilibrioPage } from '../pages/EquilibrioPage';

const ADMIN = { email: 'admin@athenas.com', senha: 'admin123' };
const USER = { email: 'colaborador@athenas.com', senha: 'senha123' };

test.describe('CT-PW-E2E | Regressão Jornadas Completas @e2e', () => {

  test('Jornada Admin: Login → todos os módulos sem erros @smoke @e2e', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.loginViaAPI(ADMIN.email, ADMIN.senha);
    const dashboard = new DashboardPage(page);

    const modulos = ['noticias', 'pdis', 'cursos', 'feedbacks', 'quiz',
                     'equilibrio', 'fisico', 'usuarios', 'relatorios', 'suporte'];

    for (const modulo of modulos) {
      await dashboard.navigateTo(modulo);
      await expect(page.locator('.page-container, .pagina-container, .pdi-container')).toBeVisible({ timeout: 10000 });
    }
  });

  test('Persistência de sessão: navegar entre módulos mantém login @e2e @seguranca', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.loginViaAPI(ADMIN.email, ADMIN.senha);
    const dashboard = new DashboardPage(page);

    await dashboard.navigateTo('noticias');
    await dashboard.navigateTo('quiz');
    await dashboard.navigateTo('fisico');

    const token = await page.evaluate(() => localStorage.getItem('token'));
    expect(token).not.toBeNull();
    await expect(page.locator('.sidebar')).toBeVisible();
  });

  test('Jornada: Quiz completo → banner de recompensa → Físico → IMC @e2e @regressao', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.loginViaAPI(ADMIN.email, ADMIN.senha);
    const dashboard = new DashboardPage(page);
    const quiz = new QuizPage(page);
    const fisico = new FisicoPage(page);

    await dashboard.navigateTo('quiz');
    await page.waitForLoadState('networkidle');

    const temPerguntas = await quiz.verificarCarregado();
    if (temPerguntas) {
      await quiz.responderTodas();
      await expect(quiz.cardResultado).toBeVisible({ timeout: 20000 });
    }

    await dashboard.navigateTo('fisico');
    await fisico.calcularIMC('70', '1.75');
    await expect(fisico.imcResultado).toBeVisible();
  });

  test('Jornada Admin: Relatórios → Notificações → Equilíbrio @e2e @admin', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.loginViaAPI(ADMIN.email, ADMIN.senha);
    const dashboard = new DashboardPage(page);
    const equilibrio = new EquilibrioPage(page);

    await dashboard.navigateTo('relatorios');
    await expect(page.locator('.relatorios-grid')).toBeVisible({ timeout: 15000 });

    await dashboard.abrirNotificacoes();
    await expect(dashboard.notifDropdown).toBeVisible();
    await dashboard.fecharNotificacoes();

    await dashboard.navigateTo('equilibrio');
    await expect(equilibrio.pageHeader).toContainText('Equilíbrio');
  });

  test('Saudação do usuário exibida no header @e2e', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.loginViaAPI(ADMIN.email, ADMIN.senha);
    const dashboard = new DashboardPage(page);
    await expect(dashboard.userGreeting).toContainText('Olá,');
  });

  test('Logout e re-login restauram sessão corretamente @e2e @seguranca', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.loginCompleto(ADMIN.email, ADMIN.senha);
    const dashboard = new DashboardPage(page);
    await dashboard.logout();
    await loginPage.loginCompleto(ADMIN.email, ADMIN.senha);
    await expect(page.locator('.sidebar')).toBeVisible();
  });
});
