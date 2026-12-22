const fs = require('fs');
const path = require('path');

const PHONE_PATTERN = /^\+\d{11,12}$/;

function countDuplicates(keys) {
    const seen = new Set();
    let duplicates = 0;

    for (const key of keys) {
        if (seen.has(key)) {
            duplicates += 1;
        } else {
            seen.add(key);
        }
    }

    return duplicates;
}

function analyzeObjects(items) {
    const entries = Array.isArray(items)
        ? items
        : Object.entries(items || {}).map(([key, phone]) => ({ key, phone }));

    let duplicates = 0;
    let invalidPhones = 0;
    let missingKeys = 0;

    if (Array.isArray(items)) {
        const keys = items.map((item) => item && item.key);
        duplicates = countDuplicates(keys.filter((key) => key !== undefined && key !== null));

        for (const item of items) {
            const key = item && item.key;
            const phone = item && item.phone;

            if (typeof key !== 'string' || key.trim() === '') {
                missingKeys += 1;
            }
            if (typeof phone !== 'string' || !PHONE_PATTERN.test(phone)) {
                invalidPhones += 1;
            }
        }
    } else {
        const keys = entries.map((entry) => entry.key);
        duplicates = countDuplicates(keys);

        for (const entry of entries) {
            const key = entry.key;
            const phone = entry.phone;

            if (typeof key !== 'string' || key.trim() === '') {
                missingKeys += 1;
            }
            if (typeof phone !== 'string' || !PHONE_PATTERN.test(phone)) {
                invalidPhones += 1;
            }
        }
    }

    return {
        checked: entries.length,
        duplicates,
        invalidPhones,
        missingKeys,
        status: duplicates || invalidPhones || missingKeys ? 'WARNING' : 'OK'
    };
}

function analyzePipeText(text) {
    const parts = text ? text.split('|') : [];
    const keys = [];
    const entries = {};

    for (let index = 0; index < parts.length - 1; index += 2) {
        const key = parts[index].trim();
        const phone = (parts[index + 1] || '').trim();
        keys.push(key);

        if (key !== '') {
            entries[key] = phone;
        }
    }

    const result = analyzeObjects(entries);

    if (parts.length > 0 && parts.length % 2 === 1) {
        result.status = 'WARNING';
    }

    result.duplicates = countDuplicates(keys);
    return result;
}

function analyzeDbIntegrity(pipeFilePath, jsonFilePath) {
    const pipePath = pipeFilePath || path.join(__dirname, 'store/storage.txt');
    const jsonPath = jsonFilePath || path.join(__dirname, 'store/upstorage.txt');

    let pipeText = '';
    let jsonText = '';

    try {
        pipeText = fs.readFileSync(pipePath, 'utf8');
    } catch (error) {
        return {
            checked: 0,
            duplicates: 0,
            invalidPhones: 0,
            missingKeys: 1,
            status: 'WARNING',
            error: `Cannot read storage: ${error.message}`
        };
    }

    if (pipeText.trim()) {
        return analyzePipeText(pipeText);
    }

    try {
        jsonText = fs.readFileSync(jsonPath, 'utf8');
        const items = JSON.parse(jsonText);

        if (items && typeof items === 'object' && !Array.isArray(items)) {
            return analyzeObjects(items);
        }

        if (Array.isArray(items)) {
            return analyzeObjects(items);
        }

        return {
            checked: 0,
            duplicates: 0,
            invalidPhones: 0,
            missingKeys: 1,
            status: 'WARNING',
            error: 'Storage format is not supported'
        };
    } catch (error) {
        return {
            checked: 0,
            duplicates: 0,
            invalidPhones: 0,
            missingKeys: 1,
            status: 'WARNING',
            error: `Cannot analyze JSON storage: ${error.message}`
        };
    }
}

function printIntegrityReport(report) {
    console.log(`Checked: ${report.checked.toLocaleString('en-US')} items`);
    console.log(`Duplicates: ${report.duplicates}`);
    console.log(`Invalid phones: ${report.invalidPhones}`);
    console.log(`Missing keys: ${report.missingKeys}`);
    console.log(`Status: ${report.status}`);

    if (report.error) {
        console.log(`Error: ${report.error}`);
    }
}

module.exports = {
    analyzeDbIntegrity,
    analyzeObjects,
    analyzePipeText,
    printIntegrityReport
};