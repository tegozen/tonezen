const { expo } = require('./app.json');

module.exports = () => {
  const simulatorOnly = process.env.TONEZEN_IOS_SIMULATOR === '1';
  return {
    ...expo,
    extra: { ...expo.extra, router: { root: 'app' } },
    ios: {
      bundleIdentifier: 'com.tonezen.expo',
      infoPlist: {
        UIBackgroundModes: ['audio'],
        NSLocalNetworkUsageDescription: 'Подключение к локальному серверу Tonezen.',
        NSAppTransportSecurity: {
          NSAllowsLocalNetworking: true,
          ...(simulatorOnly ? { NSAllowsArbitraryLoads: true } : {}),
        },
      },
    },
    plugins: [
      ...expo.plugins,
      ...(simulatorOnly ? ['./plugins/withSimulatorOnlySigning.cjs'] : []),
    ],
  };
};
