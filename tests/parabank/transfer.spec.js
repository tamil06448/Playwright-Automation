const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/parabank/LoginPage');
const { AccountsOverviewPage } = require('../../pages/parabank/AccountsOverviewPage');
const { TransferFundsPage } = require('../../pages/parabank/TransferFundsPage');
const testData = require('../../test-data/parabank-data.json');

async function getTransferAccounts(accountsPage, transferPage, amount) {
    const accounts = await accountsPage.getAccounts();
    if (accounts.length < 2) {
        return {
            unavailableReason: 'The live demo account overview does not contain two accounts for a transfer.'
        };
    }

    const requiredAmount = Number(amount);
    const eligibleAccounts = accounts.filter((account) => {
        const available = Number(account.available.replace(/[$,]/g, ''));
        return Number.isFinite(available) && available >= requiredAmount;
    });

    if (eligibleAccounts.length === 0) {
        return {
            unavailableReason: 'The live demo has no account with sufficient available funds for a transfer.'
        };
    }

    await transferPage.navigateToTransferFunds();
    const sourceAccountIds = await transferPage.fromAccountSelect
        .locator('option')
        .evaluateAll((options) => options.map((option) => option.value));
    const destinationAccountIds = await transferPage.toAccountSelect
        .locator('option')
        .evaluateAll((options) => options.map((option) => option.value));
    const source = eligibleAccounts.find((account) =>
        sourceAccountIds.includes(account.id)
    );
    const destination = accounts.find((account) =>
        account.id !== source?.id && destinationAccountIds.includes(account.id)
    );

    if (!source) {
        throw new Error('The transfer form does not offer any funded source account shown in the account overview.');
    }
    if (!destination) {
        throw new Error('The transfer form does not offer a distinct destination account shown in the account overview.');
    }

    return { source, destination };
}

test.describe('ParaBank fund transfers', () => {
    test.describe.configure({ retries: 0 });

    let accountsPage;
    let transferPage;

    test.beforeEach(async ({ page }) => {
        const loginPage = new LoginPage(page);
        accountsPage = new AccountsOverviewPage(page);
        transferPage = new TransferFundsPage(page);
        await loginPage.navigateToLogin(testData.baseUrl);
        await loginPage.login(
            testData.users.demo.username,
            testData.users.demo.password
        );
        await loginPage.waitForSuccessfulLogin();
        await transferPage.navigateToTransferFunds();
    });

    test('TC016 - Transfers a small amount between live demo accounts and verifies the debit', async ({ page }) => {
        const selection = await getTransferAccounts(
            accountsPage,
            transferPage,
            testData.transfer.amount
        );
        if (selection.unavailableReason) {
            test.skip(true, selection.unavailableReason);
        }
        const { source, destination } = selection;
        await accountsPage.navigateToOverview();
        await accountsPage.openAccountDetails(source.id);
        const previousTransactions = await accountsPage.getTransactionHistory();
        const expectedDebit = `$${Number(testData.transfer.amount).toFixed(2)}`;
        const previousMatchingDebits = previousTransactions.filter((transaction) =>
            transaction.description.includes('Funds Transfer Sent') &&
            transaction.debit === expectedDebit
        ).length;

        await transferPage.navigateToTransferFunds();
        await transferPage.transferFunds(
            testData.transfer.amount,
            source.id,
            destination.id
        );

        await expect(transferPage.transferConfirmation).toBeVisible();
        await expect(page.locator('#rightPanel')).toContainText(testData.transfer.amount);
        await accountsPage.navigateToOverview();
        await accountsPage.openAccountDetails(source.id);
        await expect.poll(async () => {
            const transactions = await accountsPage.getTransactionHistory();
            return transactions.filter((transaction) =>
                transaction.description.includes('Funds Transfer Sent') &&
                transaction.debit === expectedDebit
            ).length;
        }, { timeout: 15000 }).toBeGreaterThan(previousMatchingDebits);
    });

    test('TC017 - Confirms a transfer and reports the submitted amount', async ({ page }) => {
        const selection = await getTransferAccounts(
            accountsPage,
            transferPage,
            testData.transfer.amount
        );
        if (selection.unavailableReason) {
            test.skip(true, selection.unavailableReason);
        }
        const { source, destination } = selection;
        await transferPage.transferFunds(
            testData.transfer.amount,
            source.id,
            destination.id
        );

        await expect(transferPage.transferConfirmation).toBeVisible();
        await expect(page.locator('#rightPanel')).toContainText(testData.transfer.amount);
    });

    test('TC018 - Rejects a non-numeric transfer amount without confirming a transfer', async () => {
        const selection = await getTransferAccounts(
            accountsPage,
            transferPage,
            testData.transfer.amount
        );
        if (selection.unavailableReason) {
            test.skip(true, selection.unavailableReason);
        }
        const { source, destination } = selection;
        await transferPage.transferFunds(
            testData.transfer.invalidAmount,
            source.id,
            destination.id
        );

        await expect(transferPage.transferConfirmation).not.toBeVisible();
    });

    test('TC019 - Rejects a transfer with a missing amount', async () => {
        const selection = await getTransferAccounts(
            accountsPage,
            transferPage,
            testData.transfer.amount
        );
        if (selection.unavailableReason) {
            test.skip(true, selection.unavailableReason);
        }
        const { source, destination } = selection;
        await transferPage.fillTransferForm(undefined, source.id, destination.id);
        await transferPage.submitTransfer();

        await expect(transferPage.transferConfirmation).not.toBeVisible();
    });

    test('TC020 - Retains the selected source and destination accounts', async () => {
        const selection = await getTransferAccounts(
            accountsPage,
            transferPage,
            testData.transfer.amount
        );
        if (selection.unavailableReason) {
            test.skip(true, selection.unavailableReason);
        }
        const { source, destination } = selection;
        await transferPage.fillTransferForm(
            testData.transfer.amount,
            source.id,
            destination.id
        );

        await expect(transferPage.fromAccountSelect).toHaveValue(source.id);
        await expect(transferPage.toAccountSelect).toHaveValue(destination.id);
    });
});
