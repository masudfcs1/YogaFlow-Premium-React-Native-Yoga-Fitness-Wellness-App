module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/__tests__/**/*.test.ts?(x)'],
  transform: {
    '^.+\\.[tj]sx?$': ['babel-jest', { presets: ['babel-preset-expo'] }],
  },
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@/assets/(.*)$': '<rootDir>/assets/$1',
    '^expo-secure-store$': '<rootDir>/src/__tests__/__mocks__/empty.js',
    '^@react-native-async-storage/async-storage$': '<rootDir>/src/__tests__/__mocks__/empty.js',
    '^react-native$': '<rootDir>/src/__tests__/__mocks__/reactNative.js',
    '^expo/virtual/env$': '<rootDir>/src/__tests__/__mocks__/expoEnv.js',
  },
  transformIgnorePatterns: [
    'node_modules/(?!(@reduxjs/toolkit|immer|react-redux|reselect|@standard-schema))',
  ],
};
