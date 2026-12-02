'use strict';

const fs = require('fs');
const path = require('path');

const CASES_DIR = path.join(__dirname, '..', 'cases');
const CASE_NAMES = [
    'bottom_case_pcb',
    'bottom_case_switch',
    'bottom_case_deep',
];

/**
 * Generates a mirrored JSCAD file for each standoff case by wrapping its
 * generated `main()` function with `mirroredX()` and translating back into the
 * original X bounds.
 */
function mirrorCase(caseName) {
    const srcPath = path.join(CASES_DIR, `${caseName}.jscad`);
    const dstPath = path.join(CASES_DIR, `${caseName}_mirrored.jscad`);

    const src = fs.readFileSync(srcPath, 'utf8');
    const mainPattern = /function\s+main\s*\(\s*\)/;
    if (!mainPattern.test(src)) {
        throw new Error(`Could not find 'function main()' in ${srcPath}`);
    }

    const wrapped =
        src.replace(mainPattern, 'function _orig_main()') +
        `\nfunction main() {\n` +
        `    const obj = _orig_main();\n` +
        `    const bounds = obj.getBounds();\n` +
        `    return translate([bounds[0].x + bounds[1].x, 0, 0], obj.mirroredX());\n` +
        `}\n`;

    fs.writeFileSync(dstPath, wrapped, 'utf8');
}

for (const name of CASE_NAMES) {
    mirrorCase(name);
}
