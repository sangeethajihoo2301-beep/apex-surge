const fs = require('fs');
const path = require('path');

// 1. Patch AndroidManifest.xml with exact alarms, notifications & AccessibilityService
const manifestPath = path.join('android', 'app', 'src', 'main', 'AndroidManifest.xml');
let manifest = fs.readFileSync(manifestPath, 'utf8');

const permissions = [
  '<uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" />',
  '<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />',
  '<uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />',
  '<uses-permission android:name="android.permission.BIND_ACCESSIBILITY_SERVICE" />',
];

for (const perm of permissions) {
  const nameMatch = perm.match(/android:name="([^"]+)"/);
  if (nameMatch && !manifest.includes(nameMatch[1])) {
    manifest = manifest.replace('<application', `    ${perm}\n\n    <application`);
  }
}

const serviceXml = [
  '',
  '        <service',
  '            android:name=".StrictStudyAccessibilityService"',
  '            android:label="Apex Surge Strict Study Blocker"',
  '            android:permission="android.permission.BIND_ACCESSIBILITY_SERVICE"',
  '            android:exported="false">',
  '            <intent-filter>',
  '                <action android:name="android.accessibilityservice.AccessibilityService" />',
  '            </intent-filter>',
  '            <meta-data',
  '                android:name="android.accessibilityservice"',
  '                android:resource="@xml/accessibility_service_config" />',
  '        </service>',
  '',
].join('\n');

if (!manifest.includes('StrictStudyAccessibilityService')) {
  manifest = manifest.replace('</application>', `${serviceXml}    </application>`);
}

// Ensure android:icon and android:roundIcon point cleanly to our generated launcher mipmaps
if (/android:icon="[^"]*"/.test(manifest)) {
  manifest = manifest.replace(/android:icon="[^"]*"/, 'android:icon="@mipmap/ic_launcher"');
} else {
  manifest = manifest.replace('<application', '<application\n        android:icon="@mipmap/ic_launcher"');
}
if (/android:roundIcon="[^"]*"/.test(manifest)) {
  manifest = manifest.replace(/android:roundIcon="[^"]*"/, 'android:roundIcon="@mipmap/ic_launcher_round"');
} else {
  manifest = manifest.replace('<application', '<application\n        android:roundIcon="@mipmap/ic_launcher_round"');
}

fs.writeFileSync(manifestPath, manifest, 'utf8');

// 2. Inject accessibility description string into res/values/strings.xml
const stringsPath = path.join('android', 'app', 'src', 'main', 'res', 'values', 'strings.xml');
if (fs.existsSync(stringsPath)) {
  let stringsXml = fs.readFileSync(stringsPath, 'utf8');
  if (!stringsXml.includes('strict_study_accessibility_description')) {
    stringsXml = stringsXml.replace(
      '</resources>',
      '    <string name="strict_study_accessibility_description">Apex Surge Strict Study Blocker blocks WhatsApp, browser distractions, and YouTube Shorts while allowing normal study videos.</string>\n</resources>'
    );
    fs.writeFileSync(stringsPath, stringsXml, 'utf8');
  }
}

// 3. Register StrictStudyPlugin inside MainActivity.java
const mainActivityPath = path.join(
  'android',
  'app',
  'src',
  'main',
  'java',
  'com',
  'saju',
  'apexsurge',
  'MainActivity.java'
);
if (fs.existsSync(mainActivityPath)) {
  let mainJava = fs.readFileSync(mainActivityPath, 'utf8');
  if (!mainJava.includes('StrictStudyPlugin')) {
    if (!mainJava.includes('import android.os.Bundle;')) {
      mainJava = mainJava.replace(
        'import com.getcapacitor.BridgeActivity;',
        'import android.os.Bundle;\nimport com.getcapacitor.BridgeActivity;'
      );
    }
    mainJava = mainJava.replace(
      /public class MainActivity extends BridgeActivity\s*\{[\s\S]*?\}/,
      [
        'public class MainActivity extends BridgeActivity {',
        '    @Override',
        '    public void onCreate(Bundle savedInstanceState) {',
        '        registerPlugin(StrictStudyPlugin.class);',
        '        super.onCreate(savedInstanceState);',
        '    }',
        '}',
      ].join('\n')
    );
    fs.writeFileSync(mainActivityPath, mainJava, 'utf8');
  }
}

// 4. Enable Kotlin Android plugin in android/build.gradle and android/app/build.gradle
const rootGradlePath = path.join('android', 'build.gradle');
if (fs.existsSync(rootGradlePath)) {
  let rootGradle = fs.readFileSync(rootGradlePath, 'utf8');
  if (!rootGradle.includes('kotlin-gradle-plugin')) {
    rootGradle = rootGradle.replace(
      /dependencies\s*\{/,
      "dependencies {\n        classpath 'org.jetbrains.kotlin:kotlin-gradle-plugin:2.1.20'"
    );
    fs.writeFileSync(rootGradlePath, rootGradle, 'utf8');
  }
}

const appGradlePath = path.join('android', 'app', 'build.gradle');
if (fs.existsSync(appGradlePath)) {
  let appGradle = fs.readFileSync(appGradlePath, 'utf8');
  if (
    !appGradle.includes("apply plugin: 'kotlin-android'") &&
    !appGradle.includes('org.jetbrains.kotlin.android')
  ) {
    appGradle = appGradle.replace(
      "apply plugin: 'com.android.application'",
      "apply plugin: 'com.android.application'\napply plugin: 'kotlin-android'"
    );
  }
  if (!appGradle.includes('kotlinOptions')) {
    const compileBlock = appGradle.includes('compileOptions')
      ? ''
      : [
          '    compileOptions {',
          '        sourceCompatibility JavaVersion.VERSION_21',
          '        targetCompatibility JavaVersion.VERSION_21',
          '    }',
          '',
        ].join('\n');
    appGradle = appGradle.replace(
      /android\s*\{/,
      `android {\n${compileBlock}    kotlinOptions {\n        jvmTarget = '21'\n    }`
    );
  }
  fs.writeFileSync(appGradlePath, appGradle, 'utf8');
}

console.log('Android manifest, strings, MainActivity, and Gradle patched cleanly.');
