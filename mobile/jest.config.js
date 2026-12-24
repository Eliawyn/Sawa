const preset = require('jest-expo/jest-preset');

module.exports = {
  ...preset,
  setupFiles: [...preset.setupFiles, './jest.setup.ts'],
  // The Phosphor icons are imported from their TypeScript sources.
  transformIgnorePatterns: preset.transformIgnorePatterns.map((pattern) =>
    pattern.replace('(?!', '(?!phosphor-react-native|'),
  ),
};
