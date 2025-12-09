const nativewindConfig = require('nativewind/babel');

function stripPluginArrays(entry) {
  if (typeof entry === 'string') {
    return entry;
  }
  if (Array.isArray(entry)) {
    return entry[0];
  }
  return undefined;
}

module.exports = function(api) {
  api.cache(true);
  const nativewindPlugins = nativewindConfig().plugins ?? [];
  const filteredNativewindPlugins = nativewindPlugins.filter((entry) => {
    const name = stripPluginArrays(entry);
    return name !== 'react-native-worklets/plugin';
  });
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      ...filteredNativewindPlugins,
      'react-native-reanimated/plugin' // MUST BE LAST!
    ],
  };
};
