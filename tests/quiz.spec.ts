import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { QuizPage } from '../pages/QuizPage';

const ADMIN = { email: 'admin@athenas.com', senha: 'admin123' };

test.describe('CT-PW-04 | Quiz e Gamificação @regressao', () => {
  let dashboard: DashboardPage;
  let quiz: QuizPage;

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.loginViaAPI(ADMIN.email, ADMIN.senha);
    dashboard = new DashboardPage(page);
    quiz = new QuizPage(page);
    await dashboard.navigateTo('quiz');
    await page.waitForLoadState('networkidle');
  });

  test('Página do quiz carrega com cabeçalho @smoke', async ({ page }) => {
    await expect(page.locator('.pagina-container')).toBeVisible();
    await expect(page.locator('h1')).toContainText('Quiz');
  });

  test('Exibe pergunta ou estado vazio @smoke', async ({ page }) => {
    const temPergunta = await quiz.containerPergunta.isVisible().catch(() => false);
    const temVazio = await page.locator('.empty-state').isVisible().catch(() => false);
    expect(temPergunta || temVazio).toBe(true);
  });

  test('Botão Responder desabilitado sem seleção @validacao', async () => {
    const temPergunta = await quiz.verificarCarregado();
    test.skip(!temPergunta, 'Sem perguntas no banco');
    await expect(quiz.btnResponder).toBeDisabled();
  });

  test('Selecionar opção habilita botão Responder @regressao', async () => {
    const temPergunta = await quiz.verificarCarregado();
    test.skip(!temPergunta, 'Sem perguntas no banco');
    await quiz.selecionarPrimeiraOpcao();
    await expect(quiz.btnResponder).not.toBeDisabled();
  });

  test('Opção selecionada recebe destaque visual @regressao', async () => {
    const temPergunta = await quiz.verificarCarregado();
    test.skip(!temPergunta, 'Sem perguntas no banco');
    await quiz.selecionarPrimeiraOpcao();
    await expect(quiz.page.locator('.btn-opcao.selecionada')).toBeVisible();
  });

  test('Fluxo completo exibe tela de resultado @smoke @regressao', async () => {
    const temPergunta = await quiz.verificarCarregado();
    test.skip(!temPergunta, 'Sem perguntas no banco');
    await quiz.responderTodas();
    await expect(quiz.cardResultado).toBeVisible({ timeout: 20000 });
    await expect(quiz.cardResultado).toContainText('Quiz Finalizado');
  });

  test('Banner de recompensa exibe coins, XP e nível @regressao @gamificacao', async () => {
    const temPergunta = await quiz.verificarCarregado();
    test.skip(!temPergunta, 'Sem perguntas no banco');
    await quiz.responderTodas();
    await expect(quiz.recompensaBanner).toBeVisible({ timeout: 15000 });
    await expect(quiz.page.locator('.recompensa-item.coins')).toBeVisible();
    await expect(quiz.page.locator('.recompensa-item.xp')).toBeVisible();
    await expect(quiz.page.locator('.recompensa-item.nivel')).toBeVisible();
  });

  test('Reiniciar quiz volta para pergunta 1 @regressao', async () => {
    const temPergunta = await quiz.verificarCarregado();
    test.skip(!temPergunta, 'Sem perguntas no banco');
    await quiz.responderTodas();
    await expect(quiz.cardResultado).toBeVisible({ timeout: 20000 });
    await quiz.reiniciar();
    await expect(quiz.progresso).toContainText('Pergunta 1');
  });

  test('Pontuação final é número inteiro não-negativo @validacao', async ({ page }) => {
    const temPergunta = await quiz.verificarCarregado();
    test.skip(!temPergunta, 'Sem perguntas no banco');
    await quiz.responderTodas();
    await expect(quiz.cardResultado).toBeVisible({ timeout: 20000 });
    const texto = await page.locator('.pontuacao-final strong').textContent();
    const valor = parseInt(texto || '0');
    expect(valor).toBeGreaterThanOrEqual(0);
  });
});
