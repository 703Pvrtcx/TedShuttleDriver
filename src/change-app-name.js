
const fs = require('fs');
const path = require('path');

/*
|--------------------------------------------------------------------------
| Get App Name
|--------------------------------------------------------------------------
*/

const newAppName = process.argv.slice(2).join(' ').trim();

if (!newAppName) {
  console.error('');
  console.error('❌ Please provide an app name.');
  console.error('');
  console.error('Usage:');
  console.error(
    '  node scripts/change-app-name.js "Harmony Driver"'
  );
  console.error('');

  process.exit(1);
}

/*
|--------------------------------------------------------------------------
| Project Root
|--------------------------------------------------------------------------
*/

const projectRoot = path.resolve(__dirname, '..');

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
    console.log('⚠️ package.json not found.');
    return;
  }

  try {
    const packageJson = JSON.parse(
      fs.readFileSync(filePath, 'utf8')
    );

    /*
     * npm package names cannot contain spaces,
     * uppercase letters or most special characters.
     */
    const packageName = newAppName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    packageJson.name = packageName;

    fs.writeFileSync(
      filePath,
      JSON.stringify(packageJson, null, 2) + '\n'
    );

    console.log(
      `✅ package.json → ${packageName}`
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
  const filePath = files.capacitorConfig;

  if (!fileExists(filePath)) {
    console.log(
      '⚠️ capacitor.config.ts not found.'
    );

    return;
  }

  let content = fs.readFileSync(
    filePath,
    'utf8'
  );

  const escapedName =
    escapeTypeScriptString(newAppName);

  const appNameRegex =
    /appName\s*:\s*(['"`]).*?\1/;

  if (appNameRegex.test(content)) {
    content = content.replace(
      appNameRegex,
      `appName: '${escapedName}'`
    );
  } else {
    console.log(
      '⚠️ appName was not found in capacitor.config.ts'
    );

    return;
  }

  fs.writeFileSync(
    filePath,
    content
  );

  console.log(
    `✅ capacitor.config.ts → ${newAppName}`
  );
}

/*
|--------------------------------------------------------------------------
| Update Angular Environment Files
|--------------------------------------------------------------------------
*/

function updateEnvironmentFile(filePath) {
  const fileName = path.basename(filePath);

  if (!fileExists(filePath)) {
    console.log(
      `⚠️ ${fileName} not found.`
    );

    return;
  }

  let content = fs.readFileSync(
    filePath,
    'utf8'
  );

  const escapedName =
    escapeTypeScriptString(newAppName);

  const appNameRegex =
    /appName\s*:\s*(['"`]).*?\1/;

  if (appNameRegex.test(content)) {
    content = content.replace(
      appNameRegex,
      `appName: '${escapedName}'`
    );
  } else {
    console.log(
      `⚠️ appName was not found in ${fileName}`
    );

    return;
  }

  fs.writeFileSync(
    filePath,
    content
  );

  console.log(
    `✅ ${fileName} → ${newAppName}`
  );
}

function updateEnvironmentFiles() {
  updateEnvironmentFile(
    files.environment
  );

  updateEnvironmentFile(
    files.environmentProd
  );
}

/*
|--------------------------------------------------------------------------
| Update Android strings.xml
|--------------------------------------------------------------------------
*/

function updateAndroidStrings() {
  const filePath = files.androidStrings;

  if (!fileExists(filePath)) {
    console.log(
      '⚠️ Android strings.xml not found.'
    );

    console.log(
      '   Run: npx cap add android'
    );

    return;
  }

  let content = fs.readFileSync(
    filePath,
    'utf8'
  );

  const escapedName =
    escapeXmlString(newAppName);

  /*
   * Update:
   *
   * <string name="app_name">...</string>
   */
  const appNameRegex =
    /(<string\s+name=["']app_name["']>).*?(<\/string>)/;

  /*
   * Update:
   *
   * <string name="title_activity_main">...</string>
   */
  const titleActivityRegex =
    /(<string\s+name=["']title_activity_main["']>).*?(<\/string>)/;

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
| Run
|--------------------------------------------------------------------------
*/

console.log('');
console.log('==========================================');
console.log('        Ionic App Name Updater');
console.log('==========================================');
console.log('');

console.log(
  `📱 New App Name: ${newAppName}`
);

console.log('');

updatePackageJson();

updateCapacitorConfig();

updateEnvironmentFiles();

updateAndroidStrings();

console.log('');
console.log('==========================================');
console.log('                 DONE');
console.log('==========================================');
console.log('');

console.log('Updated files:');
console.log('');
console.log('  ✓ package.json');
console.log('  ✓ capacitor.config.ts');
console.log('  ✓ src/environments/environment.ts');
console.log(
  '  ✓ src/environments/environment.prod.ts'
);
console.log(
  '  ✓ android/app/src/main/res/values/strings.xml'
);

console.log('');
console.log('Next steps:');
console.log('');
console.log('  ionic build');
console.log('  npx cap sync android');
console.log('');

