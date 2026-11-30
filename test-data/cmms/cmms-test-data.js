require('dotenv').config();
const { randomUUID } = require('node:crypto');

const requiredEnvironmentVariables = ['CMMS_EMAIL', 'CMMS_PASSWORD'];
const missingEnvironmentVariables = requiredEnvironmentVariables.filter(
    (name) => !process.env[name]
);

if (missingEnvironmentVariables.length > 0) {
    throw new Error(
        `Missing required environment variable(s): ${missingEnvironmentVariables.join(', ')}`
    );
}

function createSyntheticAssetData() {
    const suffix = randomUUID().replace(/-/g, '');
    return {
        name: `pw-cmms-asset-${suffix}`,
        serialNumber: `PW-${suffix.slice(0, 12)}`,
        qrCode: `PW-QR-${suffix.slice(0, 12)}`,
        description: 'Synthetic Playwright test asset'
    };
}

function createSyntheticWorkOrderData() {
    const suffix = randomUUID().replace(/-/g, '');
    return {
        subject: `pw-cmms-work-order-${suffix}`,
        description: 'Synthetic Playwright test work order'
    };
}

function createSyntheticWorkRequestData() {
    const suffix = randomUUID().replace(/-/g, '').slice(0, 12);
    return {
        subject: `pw-cmms-work-request-${suffix}`,
        description: 'Synthetic Playwright Work Request used for QA automation',
        priority: 'Medium',
        category: 'Abnormality'
    };
}

function createSyntheticBillOfMaterialsData() {
    const suffix = randomUUID().replace(/-/g, '').slice(0, 12);
    return {
        name: `pw-cmms-bom-${suffix}`,
        assetName: 'Cnc Machine-2updated',
        partName: 'Belt Material',
        quantity: 1,
        description: 'Synthetic Playwright Bill of Materials record'
    };
}

module.exports = Object.freeze({
    baseUrl: 'https://cmms.tamidas.com',
    credentials: Object.freeze({
        email: process.env.CMMS_EMAIL,
        password: process.env.CMMS_PASSWORD
    }),
    invalidCredentials: Object.freeze({
        email: 'invalid-user@example.invalid',
        password: 'NotAValidTestPassword123!'
    }),
    workRequests: Object.freeze({
        search: Object.freeze({
            invalid: `pw-no-match-${randomUUID()}`,
            partial: 'Playwright',
            special: '@#$%^&',
            empty: ''
        }),
        negative: Object.freeze({
            specialSubject: '@#$%^&',
            longSubject: 'PW'.repeat(150),
            spaces: '   '
        }),
        create: createSyntheticWorkRequestData
    }),
    billOfMaterials: Object.freeze({
        search: Object.freeze({
            invalid: `pw-no-match-${randomUUID()}`,
            partial: 'Playwright',
            special: '@#$%^&',
            empty: ''
        }),
        negative: Object.freeze({
            spaces: '   ',
            specialName: '@#$%^&',
            longName: 'PW'.repeat(150),
            zeroQuantity: 0,
            negativeQuantity: -1
        }),
        create: createSyntheticBillOfMaterialsData
    }),
    createSyntheticAssetData,
    createSyntheticWorkOrderData,
    createSyntheticWorkRequestData,
    createSyntheticBillOfMaterialsData
});
