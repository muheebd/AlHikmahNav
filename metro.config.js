const { getDefaultConfig } = require('@expo/metro-config');

const config = getDefaultConfig(__dirname);

// 1. Add support for Firebase's .cjs files
config.resolver.sourceExts.push('cjs');
// 2. Fix package export resolution issues in newer Expo versions
config.resolver.unstable_enablePackageExports = false;

module.exports = config;