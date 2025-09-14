module.exports = {
  root: true,
  parser: '@typescript-eslint/parser',
  plugins: ['@typescript-eslint'],
  extends: ['eslint:recommended','plugin:@typescript-eslint/recommended'],
  env: { browser: true, es2022: true, node: true },
  ignorePatterns: ['dist','coverage','PATCHES','ARTIFACTS'],
  rules: {
    '@typescript-eslint/explicit-function-return-type': 'off'
  }
};
