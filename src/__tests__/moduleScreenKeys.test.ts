// ============================================================
// src/__tests__/moduleScreenKeys.test.ts
// Test d'intégrité des clés i18n utilisées dans les écrans principaux
// ============================================================

import { describe, it, expect } from '@jest/globals';
import * as fs from 'fs';
import * as path from 'path';

function getNestedValue(obj: any, keyPath: string): any {
  return keyPath.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
}

describe('Validation des clés de traduction i18n des écrans', () => {
  it('toutes les clés module_screen, learn, home et module_dialogue utilisées dans les écrans existent dans fr.json et en.json', () => {
    const screens = [
      path.join(__dirname, '../../app/module/[id].tsx'),
      path.join(__dirname, '../../app/(tabs)/learn.tsx'),
      path.join(__dirname, '../../app/(tabs)/index.tsx'),
      path.join(__dirname, '../../app/module-dialogue/[id].tsx'),
    ];

    const frPath = path.join(__dirname, '../locales/fr.json');
    const enPath = path.join(__dirname, '../locales/en.json');

    const frJson = JSON.parse(fs.readFileSync(frPath, 'utf8'));
    const enJson = JSON.parse(fs.readFileSync(enPath, 'utf8'));

    const namespaces = ['module_screen', 'learn', 'home', 'module_dialogue'];

    screens.forEach(screenPath => {
      if (!fs.existsSync(screenPath)) return;
      const content = fs.readFileSync(screenPath, 'utf8');

      namespaces.forEach(ns => {
        const regex = new RegExp(`t\\(['"]${ns}\\.([^'"]+)['"](?:,\\s*\\{[^}]*\\})?\\)`, 'g');
        const matches = content.matchAll(regex);

        for (const match of matches) {
          const key = match[1];
          const frVal = getNestedValue(frJson[ns], key);
          const enVal = getNestedValue(enJson[ns], key);

          if (frVal === undefined) console.log(`Missing fr.json key: ${ns}.${key}`);
          if (enVal === undefined) console.log(`Missing en.json key: ${ns}.${key}`);

          expect(frVal).toBeDefined();
          expect(enVal).toBeDefined();
        }
      });
    });
  });
});
