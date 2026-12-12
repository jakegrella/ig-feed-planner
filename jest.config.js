/** @type {import('jest').Config} */
module.exports = {
  preset: "jest-expo",
  testMatch: [
    "**/__tests__/**/*.[jt]s?(x)",
    "**/?(*.)+(spec|test).[jt]s?(x)",
  ],
  testPathIgnorePatterns: [
    "/node_modules/",
    "/android/",
    "/ios/",
    "/.expo/",
  ],
  clearMocks: true,
};
