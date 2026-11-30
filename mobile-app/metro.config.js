const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Run Metro transformer in-process to avoid Windows child-process spawn EPERM limits
config.maxWorkers = 1;

module.exports = config;
