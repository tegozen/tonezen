const { withXcodeProject } = require('expo/config-plugins');

module.exports = function withSimulatorOnlySigning(config) {
  return withXcodeProject(config, (result) => {
    const configurations = result.modResults.pbxXCBuildConfigurationSection();
    for (const configuration of Object.values(configurations)) {
      if (!configuration || typeof configuration !== 'object' || !configuration.buildSettings) {
        continue;
      }
      Object.assign(configuration.buildSettings, {
        CODE_SIGNING_ALLOWED: 'NO',
        CODE_SIGNING_REQUIRED: 'NO',
        CODE_SIGN_IDENTITY: '""',
        DEVELOPMENT_TEAM: '""',
        PROVISIONING_PROFILE_SPECIFIER: '""',
      });
    }
    return result;
  });
};
