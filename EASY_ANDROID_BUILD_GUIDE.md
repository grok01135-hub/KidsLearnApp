# KidsLearnApp — easiest Android APK build

This project is already an Android Studio project. The included GitHub Actions workflow can build a test APK in the cloud, so you do not need to install Android Studio, Java, Gradle, or the Android SDK on your phone.

## Build from an Android phone using GitHub

1. Sign in to https://github.com/ (create a free account if needed).
2. Create a new repository. You can name it `KidsLearnApp`. For a private project, choose **Private**.
3. Upload the contents of this project folder to the repository. Upload the `.github` folder too; it contains the automatic build workflow.
4. Open the repository's **Actions** tab.
5. Choose **Build KidsLearnApp APK**. If prompted, enable workflows.
6. Tap **Run workflow**, then confirm **Run workflow**.
7. Wait for the run to finish successfully. Open the completed run and find **Artifacts** at the bottom.
8. Download `KidsLearnApp-debug-apk`, extract it, and install `app-debug.apk` on your Android phone. If Android asks, allow your browser or file manager to install unknown apps.

## Important

- This workflow creates a **debug/testing APK**, not a Play Store release.
- The first build may take several minutes while Gradle and Android components are downloaded.
- The source project sets minimum Android version to Android 7.0 (API 24). Test on actual devices before distributing widely.
- For Google Play publishing, generate a signed release AAB and protect the signing key and passwords. Do not upload signing secrets to a public repository.
- The original app is designed to work offline. Speech quality depends on the text-to-speech voice installed on each device.

## What was added

`.github/workflows/android-apk.yml` automates the debug APK build using Java 17, Gradle 8.9, and Android SDK 35. It uses a Gradle installation in the cloud, so the missing Gradle wrapper files in the original ZIP are not needed for this workflow.
