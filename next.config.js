const { withSentryConfig } = require('@sentry/nextjs/config');

const config = {
  distDir: process.env.BUILD_DIR || '.next',
  // only PUBLIC env variables here (accessible on the client side)
  env: {
    ENV: process.env.ENV,
    PORT: process.env.PORT,
    APP_URL: process.env.APP_URL,
    RW_API: process.env.RW_API,
    GFW_PROXY_API: process.env.APP_URL + "/gfw-data-api",
    OTP_API: process.env.OTP_API,
    OTP_API_KEY: process.env.OTP_API_KEY,
    OTP_COUNTRIES: process.env.OTP_COUNTRIES,
    OTP_COUNTRIES_IDS: process.env.OTP_COUNTRIES_IDS,
    MAPBOX_API_KEY: process.env.MAPBOX_API_KEY,
    GOOGLE_API_KEY: process.env.GOOGLE_API_KEY,
    DOCUMENTS_MINDATE: process.env.DOCUMENTS_MINDATE,
    FEATURE_COUNTRY_PAGES: process.env.FEATURE_COUNTRY_PAGES,
    FEATURE_MAP_PAGE: process.env.FEATURE_MAP_PAGE,
    SENTRY_DSN: process.env.SENTRY_DSN,
    GOOGLE_TAG_MANAGER_KEY: process.env.GOOGLE_TAG_MANAGER_KEY,
    OSANO_ID: process.env.OSANO_ID,
    DISABLE_HOTJAR: process.env.DISABLE_HOTJAR
  },
  sassOptions: {
    // dart-sass prepends a BOM when the output has non-ASCII characters, which
    // Turbopack's CSS parser rejects. The page is served UTF-8 regardless.
    charset: false,
    quietDeps: true,
    silenceDeprecations: [
      'import',
      'global-builtin',
      'color-functions',
      'slash-div',
      'legacy-js-api',
      'if-function'
    ],
  },
  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '3000',
        pathname: "/**"
      },
    ],
  },
  i18n: {
    locales: ['en', 'es', 'fr', 'pt', 'zh', 'ja', 'ko', 'vi'],
    defaultLocale: 'en'
  },
  compress: false, // NGINX will handle this with dynamic compression and better algorithms, static assets pre-compressed by script/compress-static (not all)
  // no docs pointer for coding agents in AGENTS.md; with agentUpgrade off, next dev writes no AGENTS.md
  agentRules: false,
  async redirects() {
    return [
      {
        // numeric ids are left to proxy.js, which redirects straight to the slug
        source: '/operators/:id([^/]*[^0-9/][^/]*)',
        destination: '/operators/:id/overview',
        permanent: true
      },
      {
        source: '/countries/:id',
        destination: '/countries/:id/overview',
        permanent: true
      },
      {
        source: '/help',
        destination: '/help/overview',
        permanent: true
      },
    ]
  },
  async rewrites() {
    return [
      {
        source: "/gfw-data-api/:path*",
        destination: "/api/gfw-data/:path*",
      }
    ];
  },
  turbopack: {
    resolveAlias: {
      // browser only: messages arrive precompiled (utils/translations.js), same as webpack below
      // lib/ is the ES-module build; the CommonJS one at the package root pulls in all of tslib
      '@formatjs/icu-messageformat-parser': { browser: '@formatjs/icu-messageformat-parser/lib/no-parser' },
    },
    rules: {
      // see the loader for why this one dependency file needs rewriting
      '**/@luma.gl/webgl/dist/esm/webgl-utils/webgl-types.js': {
        loaders: [require.resolve('./tools/luma-gl-module-shim.js')],
      },
    },
  },
  experimental: {
    optimizePackageImports: ["modules"],
    // no upgrade block in AGENTS.md for coding agents, and no upgrade menu pausing interactive builds
    agentUpgrade: false
  },
  webpack(webpackConfig, { isServer }) {
    // Messages reach the browser precompiled (utils/translations.js), so it doesn't need the
    // ~10 kB gz ICU parser. `$` keeps the alias from also rewriting the no-parser subpath.
    if (!isServer) {
      webpackConfig.resolve.alias = {
        ...webpackConfig.resolve.alias,
        '@formatjs/icu-messageformat-parser$': '@formatjs/icu-messageformat-parser/lib/no-parser'
      };
    }

    // `yarn build:coverage`: instrument app source for e2e coverage. Runs as a pre-loader on the
    // original source; .nycrc.json picks the files.
    if (process.env.COVERAGE === 'true') {
      // counters wrap `typeof window` checks, so the server-only imports behind them are no
      // longer tree-shaken out of the client bundle
      if (!isServer) {
        webpackConfig.resolve.fallback = { ...webpackConfig.resolve.fallback, async_hooks: false };
      }
      webpackConfig.module.rules.push({
        test: /\.js$/,
        enforce: 'pre',
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: {
            babelrc: false,
            configFile: false,
            parserOpts: { plugins: ['jsx'] },
            plugins: ['istanbul']
          }
        }
      });
    }
    return webpackConfig;
  },
  onDemandEntries: {
    // period (in ms) where the server will keep pages in the buffer
    maxInactiveAge: 10 * 60 * 1000, // 10 minutes
    // number of pages that should be kept simultaneously without being disposed
    pagesBufferLength: 6
  },
};

const sentryWebpackPluginOptions = {
  // Additional config options for the Sentry Webpack plugin. Keep in mind that
  // the following options are set automatically, and overriding them is not
  // recommended:
  //   release, url, org, project, authToken, configFile, stripPrefix,
  //   urlPrefix, include, ignore
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: true, // Suppresses all logs
  widenClientFileUpload: true,
  bundleSizeOptimizations: {
    excludeDebugStatements: true,
    excludeReplayShadowDom: true,
    excludeReplayIframe: true,
    excludeReplayWorker: true,
  },
  ...(process.env.SENTRY_DISABLE_RELEASE === 'true' && {
    release: {
      create: false,
      finalize: false,
    }
  })
  // For all available options, see:
  // https://github.com/getsentry/sentry-webpack-plugin#options.
};

if (process.env.ANALYZE === 'true') {
  const withBundleAnalyzer = require('@next/bundle-analyzer')({
    enabled: true
  })
  module.exports = withBundleAnalyzer(withSentryConfig(config, sentryWebpackPluginOptions));
} else {
  // Make sure adding Sentry options is the last code to run before exporting, to
  // ensure that your source maps include changes from all other Webpack plugins
  module.exports = withSentryConfig(config, sentryWebpackPluginOptions);
}

