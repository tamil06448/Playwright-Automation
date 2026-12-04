const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/parabank/LoginPage');
const { AccountsOverviewPage } = require('../../pages/parabank/AccountsOverviewPage');
const { BillPayPage } = require('../../pages/parabank/BillPayPage');
const testData = require('../../test-data/parabank-data.json');

async function getBillPaySource(accountsPage, billPayPage, amount) {
    const accounts = await accountsPage.getAccounts();
    if (accounts.length === 0) {
        return {
            unavailableReason: 'The live demo account overview contains no accounts.'
        };
    }

    const requiredAmount = Number(amount);
    const eligibleAccounts = accounts.filter((account) => {
        const available = Number(account.available.replace(/[$,]/g, ''));
        return Number.isFinite(available) && available >= requiredAmount;
    });

    if (eligibleAccounts.length === 0) {
        return {
            unavailableReason: 'The live demo has no account with sufficient available funds for bill payment.'
        };
    }

    await billPayPage.navigateToBillPay();
    const selectableAccountIds = await billPayPage.fromAccountSelect
        .locator('option')
        .evaluateAll((options) => options.map((option) => option.value));

    const source = eligibleAccounts.find((account) =>
        selectableAccountIds.includes(account.id)
    );
    if (!source) {
        throw new Error('The bill payment form does not offer any funded account shown in the account overview.');
    }
    return { source };
}

test.describe('ParaBank bill payments', () => {
    test.describe.configure({ retries: 0 });

    let accountsPage;
    let billPayPage;

    test.beforeEach(async ({ page }) => {
        const loginPage = new LoginPage(page);
        accountsPage = new AccountsOverviewPage(page);
        billPayPage = new BillPayPage(page);
        await loginPage.navigateToLogin(testData.baseUrl);
        await loginPage.login(
            testData.users.demo.username,
            testData.users.demo.password
        );
        await loginPage.waitForSuccessfulLogin();
        await billPayPage.navigateToBillPay();
    });

    test('TC021 - Pays a synthetic utility bill from a live demo account', async ({ page }) => {
        const selection = await getBillPaySource(
            accountsPage,
            billPayPage,
            testData.billPayment.amount
        );
        if (selection.unavailableReason) {
            test.skip(true, selection.unavailableReason);
        }
        const { source } = selection;
        await billPayPage.payBill(
            testData.billPayment.payee,
            testData.billPayment.amount,
            source.id
        );
        await billPayPage.waitForPaymentResult();

        await expect(billPayPage.serverError).not.toBeVisible();
        await expect(billPayPage.paymentConfirmation).toBeVisible();
        await expect(page.locator('#rightPanel')).toContainText(
            testData.billPayment.payee.name
        );
    });

    test('TC022 - Confirms the bill payment amount and recipient', async ({ page }) => {
        const selection = await getBillPaySource(
            accountsPage,
            billPayPage,
            testData.billPayment.amount
        );
        if (selection.unavailableReason) {
            test.skip(true, selection.unavailableReason);
        }
        const { source } = selection;
        await billPayPage.payBill(
            testData.billPayment.payee,
            testData.billPayment.amount,
            source.id
        );
        await billPayPage.waitForPaymentResult();

        await expect(billPayPage.serverError).not.toBeVisible();
        await expect(billPayPage.paymentConfirmation).toBeVisible();
        await expect(page.locator('#rightPanel')).toContainText(
            testData.billPayment.payee.name
        );
        await expect(page.locator('#rightPanel')).toContainText(
            testData.billPayment.amount
        );
    });

    test('TC023 - Keeps the bill payment form open when required details are missing', async ({ page }) => {
        await billPayPage.submitBillPayment();

        await expect(page.getByRole('heading', {
            name: 'Bill Payment Service',
            exact: true
        })).toBeVisible();
        await expect(billPayPage.paymentConfirmation).not.toBeVisible();
        await expect(billPayPage.payeeFields.name).toHaveValue('');
        await expect(billPayPage.amountInput).toHaveValue('');
    });

    test('TC024 - Retains the synthetic recipient and amount in the bill payment form', async () => {
        const selection = await getBillPaySource(
            accountsPage,
            billPayPage,
            testData.billPayment.amount
        );
        if (selection.unavailableReason) {
            test.skip(true, selection.unavailableReason);
        }
        const { source } = selection;
        await billPayPage.fillBillPaymentForm(
            testData.billPayment.payee,
            testData.billPayment.amount,
            source.id
        );

        await expect(billPayPage.payeeFields.name).toHaveValue(
            testData.billPayment.payee.name
        );
        await expect(billPayPage.amountInput).toHaveValue(
            testData.billPayment.amount
        );
        await expect(billPayPage.fromAccountSelect).toHaveValue(source.id);
    });
});
