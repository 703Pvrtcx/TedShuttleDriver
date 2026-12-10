
const fs = require('fs');
const path = require('path');

/*
|--------------------------------------------------------------------------
| Usage
|--------------------------------------------------------------------------
|
| node scripts/change-app-info.js "Harmony Driver,2.02"
|
|--------------------------------------------------------------------------
*/

/*
|--------------------------------------------------------------------------
| Read Parameters
|--------------------------------------------------------------------------
*/

const input = process.argv.slice(2).join(' ').trim();

if (!input) {
  console.error('');
  console.error('❌ Please provide app name and version.');
  console.error('');
  console.error('Usage:');
  console.error(
    '  node scripts/change-app-info.js "Harmony Driver,2.02"'
  );
  console.error('');

  process.exit(1);
}

/*
|--------------------------------------------------------------------------
| Split App Name + Version
|--------------------------------------------------------------------------
*/

const commaIndex = input.lastIndexOf(',');

if (commaIndex === -1) {
  console.error('');
  console.error(
    '❌ Invalid format. Use: "App Name,Version"'
  );
  console.error('');
  console.error(
    'Example: "Harmony Driver,2.02"'
  );
  console.error('');

  process.exit(1);
}

const newAppName = input
  .substring(0, commaIndex)
  .trim();

const newVersion = input
  .substring(commaIndex + 1)
  .trim();

if (!newAppName) {
  console.error('❌ App name cannot be empty.');
  process.exit(1);
}

if (!newVersion) {
  console.error('❌ Version cannot be empty.');
  process.exit(1);
}

/*
|--------------------------------------------------------------------------
| Validate Version
|--------------------------------------------------------------------------
|
| Examples:
| 1.0
| 1.01
| 2.02
| 10.5.1
| 2.0.0
|
|--------------------------------------------------------------------------
*/

if (!/^\d+(\.\d+)*$/.test(newVersion)) {
  console.error('');
  console.error(
    `❌ Invalid version: ${newVersion}`
  );
  console.error('');
  console.error(
    'Use a numeric version such as 2.02 or 2.0.2'
  );
  console.error('');

  process.exit(1);
}

/*
|--------------------------------------------------------------------------
| Generate Android Version Code
|--------------------------------------------------------------------------
|
| Example:
|
| 2.02    → 202
| 2.03    → 203
| 2.10    → 210
| 2.1.5   → 20105
|
|--------------------------------------------------------------------------
*/

function generateVersionCode(version) {
  const parts = version
    .split('.')
    .map(Number);

  if (parts.length === 1) {
    return parts[0] * 100;
  }

  if (parts.length === 2) {
    return (
      parts[0] * 100 +
      parts[1]
    );
  }

  return (
    parts[0] * 10000 +
    parts[1] * 100 +
    parts[2]
  );
}

const versionCode =
  generateVersionCode(newVersion);

/*
|--------------------------------------------------------------------------
| Project Root
|--------------------------------------------------------------------------
*/

const projectRoot =
  path.resolve(__dirname, '..');

/*
|--------------------------------------------------------------------------
| File Paths
|--------------------------------------------------------------------------
*/

const files = {
  packageJson: path.join(
    projectRoot,
    'package.json'
  ),

  capacitorConfig: path.join(
    projectRoot,
    'capacitor.config.ts'
  ),

  environment: path.join(
    projectRoot,
    'src',
    'environments',
    'environment.ts'
  ),

  environmentProd: path.join(
    projectRoot,
    'src',
    'environments',
    'environment.prod.ts'
  ),

  androidBuildGradle: path.join(
    projectRoot,
    'android',
    'app',
    'build.gradle'
  ),

  androidBuildGradleKts: path.join(
    projectRoot,
    'android',
    'app',
    'build.gradle.kts'
  ),

  androidStrings: path.join(
    projectRoot,
    'android',
    'app',
    'src',
    'main',
    'res',
    'values',
    'strings.xml'
  ),
};

/*
|--------------------------------------------------------------------------
| Helpers
|--------------------------------------------------------------------------
*/

function fileExists(filePath) {
  return fs.existsSync(filePath);
}

function escapeTypeScriptString(value) {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'");
}

function escapeXmlString(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, "\\'");
}

/*
|--------------------------------------------------------------------------
| Update package.json
|--------------------------------------------------------------------------
*/

function updatePackageJson() {
  const filePath = files.packageJson;

  if (!fileExists(filePath)) {
    console.log(
      '⚠️ package.json not found.'
    );

    return;
  }

  try {
    const packageJson = JSON.parse(
      fs.readFileSync(
        filePath,
        'utf8'
      )
    );

    /*
     * npm package name
     */
    const packageName = newAppName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    packageJson.name = packageName;

    /*
     * Application version
     */
    packageJson.version = newVersion;

    fs.writeFileSync(
      filePath,
      JSON.stringify(
        packageJson,
        null,
        2
      ) + '\n'
    );

    console.log(
      `✅ package.json name → ${packageName}`
    );

    console.log(
      `✅ package.json version → ${newVersion}`
    );
  } catch (error) {
    console.error(
      '❌ Failed to update package.json:',
      error.message
    );
  }
}

/*
|--------------------------------------------------------------------------
| Update capacitor.config.ts
|--------------------------------------------------------------------------
*/

function updateCapacitorConfig() {
  const filePath =
    files.capacitorConfig;

  if (!fileExists(filePath)) {
    console.log(
      '⚠️ capacitor.config.ts not found.'
    );

    return;
  }

  let content =
    fs.readFileSync(
      filePath,
      'utf8'
    );

  const escapedName =
    escapeTypeScriptString(
      newAppName
    );

  /*
   * Update appName
   */
  const appNameRegex =
    /appName\s*:\s*(['"`]).*?\1/;

  if (appNameRegex.test(content)) {
    content = content.replace(
      appNameRegex,
      `appName: '${escapedName}'`
    );

    console.log(
      `✅ capacitor.config.ts appName → ${newAppName}`
    );
  } else {
    console.log(
      '⚠️ appName not found in capacitor.config.ts'
    );
  }

  fs.writeFileSync(
    filePath,
    content
  );
}

/*
|--------------------------------------------------------------------------
| Update Angular Environment Files
|--------------------------------------------------------------------------
*/

function updateEnvironmentFile(
  filePath,
  production
) {
  const fileName =
    path.basename(filePath);

  if (!fileExists(filePath)) {
    console.log(
      `⚠️ ${fileName} not found.`
    );

    return;
  }

  let content =
    fs.readFileSync(
      filePath,
      'utf8'
    );

  const escapedName =
    escapeTypeScriptString(
      newAppName
    );

  const escapedVersion =
    escapeTypeScriptString(
      newVersion
    );

  /*
   * Update appName
   */
  const appNameRegex =
    /appName\s*:\s*(['"`]).*?\1/;

  if (appNameRegex.test(content)) {
    content = content.replace(
      appNameRegex,
      `appName: '${escapedName}'`
    );
  } else {
    console.log(
      `⚠️ appName not found in ${fileName}`
    );
  }

  /*
   * Update appVersion
   */
  const appVersionRegex =
    /appVersion\s*:\s*(['"`]).*?\1/;

  if (appVersionRegex.test(content)) {
    content = content.replace(
      appVersionRegex,
      `appVersion: '${escapedVersion}'`
    );
  } else {
    /*
     * Add appVersion after appName
     */
    const appNameLineRegex =
      /(appName\s*:\s*['"`].*?['"`],?)/;

    if (appNameLineRegex.test(content)) {
      content = content.replace(
        appNameLineRegex,
        `$1\n  appVersion: '${escapedVersion}',`
      );
    } else {
      console.log(
        `⚠️ Could not add appVersion to ${fileName}`
      );
    }
  }

  fs.writeFileSync(
    filePath,
    content
  );

  console.log(
    `✅ ${fileName} appName → ${newAppName}`
  );

  console.log(
    `✅ ${fileName} appVersion → ${newVersion}`
  );
}

function updateEnvironmentFiles() {
  updateEnvironmentFile(
    files.environment,
    false
  );

  updateEnvironmentFile(
    files.environmentProd,
    true
  );
}

/*
|--------------------------------------------------------------------------
| Update Android build.gradle
|--------------------------------------------------------------------------
*/

function updateAndroidBuildGradle() {
  const filePath =
    files.androidBuildGradle;

  if (!fileExists(filePath)) {
    console.log(
      'ℹ️ build.gradle not found.'
    );

    return false;
  }

  let content =
    fs.readFileSync(
      filePath,
      'utf8'
    );

  /*
   * Update versionCode
   */
  const versionCodeRegex =
    /versionCode\s+\d+/;

  if (versionCodeRegex.test(content)) {
    content = content.replace(
      versionCodeRegex,
      `versionCode ${versionCode}`
    );
  } else {
    console.log(
      '⚠️ versionCode not found in build.gradle'
    );
  }

  /*
   * Update versionName
   */
  const versionNameRegex =
    /versionName\s+["'][^"']+["']/;

  if (versionNameRegex.test(content)) {
    content = content.replace(
      versionNameRegex,
      `versionName "${newVersion}"`
    );
  } else {
    console.log(
      '⚠️ versionName not found in build.gradle'
    );
  }

  fs.writeFileSync(
    filePath,
    content
  );

  console.log(
    `✅ Android versionCode → ${versionCode}`
  );

  console.log(
    `✅ Android versionName → ${newVersion}`
  );

  return true;
}

/*
|--------------------------------------------------------------------------
| Update Android build.gradle.kts
|--------------------------------------------------------------------------
*/

function updateAndroidBuildGradleKts() {
  const filePath =
    files.androidBuildGradleKts;

  if (!fileExists(filePath)) {
    return false;
  }

  let content =
    fs.readFileSync(
      filePath,
      'utf8'
    );

  /*
   * Update versionCode
   */
  const versionCodeRegex =
    /versionCode\s*=\s*\d+/;

  if (versionCodeRegex.test(content)) {
    content = content.replace(
      versionCodeRegex,
      `versionCode = ${versionCode}`
    );
  } else {
    console.log(
      '⚠️ versionCode not found in build.gradle.kts'
    );
  }

  /*
   * Update versionName
   */
  const versionNameRegex =
    /versionName\s*=\s*["'][^"']+["']/;

  if (versionNameRegex.test(content)) {
    content = content.replace(
      versionNameRegex,
      `versionName = "${newVersion}"`
    );
  } else {
    console.log(
      '⚠️ versionName not found in build.gradle.kts'
    );
  }

  fs.writeFileSync(
    filePath,
    content
  );

  console.log(
    `✅ Android versionCode → ${versionCode}`
  );

  console.log(
    `✅ Android versionName → ${newVersion}`
  );

  return true;
}

/*
|--------------------------------------------------------------------------
| Update Android Version
|--------------------------------------------------------------------------
*/

function updateAndroidVersion() {
  const gradleUpdated =
    updateAndroidBuildGradle();

  if (!gradleUpdated) {
    updateAndroidBuildGradleKts();
  }
}

/*
|--------------------------------------------------------------------------
| Update Android strings.xml
|--------------------------------------------------------------------------
*/

function updateAndroidStrings() {
  const filePath =
    files.androidStrings;

  if (!fileExists(filePath)) {
    console.log(
      '⚠️ Android strings.xml not found.'
    );

    console.log(
      '   Run: npx cap add android'
    );

    return;
  }

  let content =
    fs.readFileSync(
      filePath,
      'utf8'
    );

  const escapedName =
    escapeXmlString(
      newAppName
    );

  /*
   * app_name
   */
  const appNameRegex =
    /(<string\s+name=["']app_name["']>).*?(<\/string>)/;

  if (appNameRegex.test(content)) {
    content = content.replace(
      appNameRegex,
      `$1${escapedName}$2`
    );

    console.log(
      `✅ Android app_name → ${newAppName}`
    );
  } else {
    console.log(
      '⚠️ app_name not found in strings.xml'
    );
  }

  /*
   * title_activity_main
   */
  const titleActivityRegex =
    /(<string\s+name=["']title_activity_main["']>).*?(<\/string>)/;

  if (titleActivityRegex.test(content)) {
    content = content.replace(
      titleActivityRegex,
      `$1${escapedName}$2`
    );

    console.log(
      `✅ title_activity_main → ${newAppName}`
    );
  }

  fs.writeFileSync(
    filePath,
    content
  );
}

/*
|--------------------------------------------------------------------------
| Execute
|--------------------------------------------------------------------------
*/

console.log('');
console.log(
  '=========================================='
);

console.log(
  '       Ionic App Name & Version Updater'
);

console.log(
  '=========================================='
);

console.log('');

console.log(
  `📱 App Name    : ${newAppName}`
);

console.log(
  `📦 Version     : ${newVersion}`
);

console.log(
  `🔢 Version Code: ${versionCode}`
);

console.log('');

updatePackageJson();

updateCapacitorConfig();

updateEnvironmentFiles();

updateAndroidVersion();

updateAndroidStrings();

console.log('');

console.log(
  '=========================================='
);

console.log(
  '                  DONE'
);

console.log(
  '=========================================='
);

console.log('');

console.log('Updated:');
console.log('');
console.log('  ✓ package.json');
console.log('  ✓ capacitor.config.ts');
console.log('  ✓ environment.ts');
console.log('  ✓ environment.prod.ts');
console.log('  ✓ Android versionCode');
console.log('  ✓ Android versionName');
console.log('  ✓ Android strings.xml');

console.log('');

console.log('Next steps:');
console.log('');
console.log('  ionic build');
console.log('  npx cap sync android');
console.log('');

console.log(
  'Then build your APK/AAB from Android Studio.'
);

console.log('');

