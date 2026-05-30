const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Exclude server-side env files from bundling
config.resolver.blockList = [
  ...(config.resolver.blockList || []),
  /.*\.env\.server\.local$/,
  /.*\.env\.local$/,
];

// Path aliases for Metro resolver
config.resolver.alias = {
  ...(config.resolver.alias || {}),
  '@': './src',
  '@core': './src/core',
  '@features': './src/features',
  '@navigation': './src/navigation',
};

// Ensure Metro can resolve modern module formats (do not clobber Expo defaults)
config.resolver.sourceExts = Array.from(
  new Set([...(config.resolver.sourceExts || []), 'cjs', 'mjs'])
);


// Minifier configuration for production
config.transformer.minifierConfig = {
  keep_classnames: true,
  keep_fnames: true,
  mangle: { keep_fnames: true },
  output: { ascii_only: true },
  sourceMap: { includeSources: false },
  compress: {
    drop_console: true, // Remove console.log in production
    drop_debugger: true,
    unused: true,
    dead_code: true,
  },
};

module.exports = config;
