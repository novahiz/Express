#!/usr/bin/env node
/**
 * Script: add-a11y.js
 * Ajoute les props d'accessibilité manquantes aux screens React Native.
 * Usage: node scripts/add-a11y.js
 */

const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');

// Screens to fix with their interactive elements
const screensToFix = [
  {
    file: 'src/features/auth/screens/VerificationScreen.tsx',
    elements: [
      { pattern: /<TouchableOpacity\n\s+onPress=\{navigation\.goBack\(\)\}\n\s+style=\{styles\.backBtn\}/g, replacement: '<TouchableOpacity\n              onPress={navigation.goBack()}\n              style={styles.backBtn}\n              {...a11y.button(\'Retour\')}' },
      { pattern: /<TouchableOpacity\n\s+onPress=\{handleResend\}/g, replacement: '<TouchableOpacity\n                onPress={handleResend}\n                {...a11y.button(\'Renvoyer le code\')}' },
      { pattern: /<TouchableOpacity\n\s+onPress=\{handleVerify\}/g, replacement: '<TouchableOpacity\n                onPress={handleVerify}\n                {...a11y.button(\'Valider le code\')}' },
    ],
    importAdd: "import { a11y } from '../../../core/utils/a11y';",
    importAfter: "import i18n from '../../../core/i18n';",
  },
  {
    file: 'src/features/orders/screens/NewOrderScreen.tsx',
    elements: [
      { pattern: /<TouchableOpacity\s*\n\s*onPress=\{prevStep\}\s*\n\s*style=\{styles\.backBtn\}/g, replacement: '<TouchableOpacity onPress={prevStep} style={styles.backBtn}\n            {...a11y.button(\'Retour\')}' },
      { pattern: /<TouchableOpacity\s*\n\s*style=\[styles\.nextBtn/g, replacement: '<TouchableOpacity\n            style={[styles.nextBtn}\n            {...a11y.button(\'Continuer\')}' },
    ],
    importAdd: "import { a11y } from '../../../core/utils/a11y';",
    importAfter: "import { useTheme } from '../../../core/theme/ThemeContext';",
  },
  {
    file: 'src/features/orders/screens/OrdersScreen.tsx',
    elements: [
      { pattern: /accessibilityLabel/g, replacement: null }, // skip if already has a11y
    ],
    importAdd: "import { a11y } from '../../../core/utils/a11y';",
    importAfter: "import { useTheme } from '../../../core/theme/ThemeContext';",
    skipIfHas: 'accessibilityLabel',
  },
  {
    file: 'src/features/enterprise/screens/FleetTrackingScreen.tsx',
    elements: [
      { pattern: /accessibilityLabel/g, replacement: null },
    ],
    importAdd: "import { a11y } from '../../../core/utils/a11y';",
    importAfter: "import { useTheme } from '../../../core/theme/ThemeContext';",
    skipIfHas: 'accessibilityLabel',
  },
  {
    file: 'src/features/profile/screens/SecurityScreen.tsx',
    elements: [
      { pattern: /accessibilityLabel/g, replacement: null },
    ],
    importAdd: "import { a11y } from '../../../core/utils/a11y';",
    importAfter: "import { useTheme } from '../../../core/theme/ThemeContext';",
    skipIfHas: 'accessibilityLabel',
  },
  {
    file: 'src/features/orders/screens/OrderDetailsScreen.tsx',
    elements: [
      { pattern: /accessibilityLabel/g, replacement: null },
    ],
    importAdd: "import { a11y } from '../../../core/utils/a11y';",
    importAfter: "import { useTheme } from '../../../core/theme/ThemeContext';",
    skipIfHas: 'accessibilityLabel',
  },
];

let totalFixed = 0;
let totalSkipped = 0;

for (const screen of screensToFix) {
  const filePath = path.join(root, screen.file);
  let content = fs.readFileSync(filePath, 'utf8');

  // Skip if already has accessibility labels
  if (screen.skipIfHas && content.includes(screen.skipIfHas)) {
    console.log(`skip - ${path.basename(screen.file)} (already has a11y)`);
    totalSkipped++;
    continue;
  }

  // Add import if not present
  if (!content.includes('a11y')) {
    content = content.replace(screen.importAfter, screen.importAfter + '\n' + screen.importAdd);
  }

  // Apply element fixes
  let fixed = false;
  for (const el of screen.elements) {
    if (el.replacement && el.pattern.test(content)) {
      content = content.replace(el.pattern, el.replacement);
      fixed = true;
    }
  }

  if (fixed) {
    fs.writeFileSync(filePath, content);
    console.log(`fixed - ${path.basename(screen.file)}`);
    totalFixed++;
  } else {
    console.log(`skip - ${path.basename(screen.file)} (no patterns matched)`);
    totalSkipped++;
  }
}

console.log(`\nDone: ${totalFixed} fixed, ${totalSkipped} skipped`);
