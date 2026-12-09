# Play & Learn - kids learning app (Android Studio project)

An offline early-years learning app for children ages 1-6, with age pathways for toddlers (1-2), nursery (3-4), and kindergarten (5-6). No ads, no internet, no permissions, nothing collected.

| Section | What the child does |
|---|---|
| **Explore & Learn** | Age-based pathways with picture-and-voice flashcards for colours, animals, fruits, body parts, family, transport, weather, community helpers, opposites, days, months and healthy habits. Tap to hear each word and a simple explanation; older learners can play topic quizzes. |
| **ABC** | Tap A-Z, see the picture words, hear "A is for Apple", trace letters with a finger (upper and lower case), play A to Z automatically |
| **Say It** (pronunciation) | Letter name, phonics sound, slow mode, a mouth tip for each letter, example words, "Say it with me" practice with a countdown, and a Listen & pick quiz |
| **123** | Numbers 1-20 with counting objects that light up as they are counted, number tracing, a 1-100 chart with count by 1s, 2s, 5s and 10s |
| **Shapes** | 10 shapes that spin, bounce and change colour, sides and corners, real-life examples, a Find the shape game |
| **Math** | Add, take away, times, count, and more-or-less, each at Easy / Medium / Hard, 10 questions per round, 1-3 stars |
| **Rhymes & Songs** | 7 sing-along songs (ABC, Twinkle, Row Row Row, Old MacDonald, Baa Baa, Mary Had a Little Lamb, Count With Me). Real melodies, word-by-word highlighting, slow / normal / fast, loop, read-along |
| **Fun Show** (animation) | ABC Train, Count the Fish, Dancing Shapes with a drum beat, Pop the Balloons (letters and numbers) |

Stars are saved on the device. Settings (gear on the home screen): sound on/off, voice speed, clear stars.

## 1. Age groups and learning approach

Choose an age band in Explore & Learn. Ages 1-2 focus on listening, pictures and naming; ages 3-4 add vocabulary and simple games; ages 5-6 add calendar words, opposites and quizzes. A parent or teacher should guide young children. The app uses the device text-to-speech voice; real recorded narration is not included.

## 2. Build the APK (Android Studio)

1. Install **Android Studio** (current version) from developer.android.com/studio.
2. **File > Open** and choose this `KidsLearnApp` folder. Wait for "Gradle sync" to finish (the first sync downloads Gradle 8.9 and the Android SDK 35 pieces, so it needs internet once). If Studio offers to update the Android Gradle Plugin, accepting is fine.
3. **Test it:** plug in a phone (USB debugging on) or create an emulator in Device Manager, then press the green Run button.
4. **Make an APK to share or install:** Build > Build Bundle(s) / APK(s) > **Build APK(s)**. The file is at `app/build/outputs/apk/debug/app-debug.apk`. Copy it to a phone and open it (allow "install unknown apps" when asked).
5. **Release version (for Google Play or a clean APK):** Build > **Generate Signed Bundle / APK**. Create a keystore, and keep it and its passwords safe: you need the same one for every update. Choose **Android App Bundle** for Google Play, or **APK** to hand out directly.

It runs on Android 7.0 and newer (minSdk 24), on phones and tablets, in portrait and landscape.

## 3. Make it yours

- **App name:** `app/src/main/res/values/strings.xml`
- **App id** (must be unique on Google Play): `applicationId` in `app/build.gradle.kts`, and the `namespace` there plus the package name in `MainActivity.kt` if you want them to match.
- **Icon:** replace the files in `app/src/main/res/mipmap-*` (or use right-click `res` > New > Image Asset). A 512 px version for the Play Store is in `store/icon-512.png`.
- **Lessons, words, songs:** all content is in `app/src/main/assets/www/js/data.js`. The look is in `css/style.css`. You can edit these without any Kotlin.
- **Add a song:** copy one `SONGS` entry. Each line is `L("lyrics", "notes", "beats")` with one note per syllable (a word ending in `-` continues into the next syllable). Use traditional or your own tunes.
- **Real voice recordings:** see `app/src/main/assets/www/audio/README.txt`.

## 4. Voices (important for pronunciation)

The app uses the phone's text-to-speech voice. For the best English voice, on the phone open Settings > Languages > Text-to-speech and make sure **Speech Services by Google** is installed with English (US) downloaded. Voice quality differs between phones. For the clearest letter sounds, record your own clips and switch on `useClips` (see the audio README): a real voice beats a synthetic one for phonics.

## 5. Other platforms

The whole app is plain HTML, CSS and JavaScript in `app/src/main/assets/www`, so the same lessons also run elsewhere:

- **Any phone browser (Android, iPhone, tablet):** put the `www` folder on any HTTPS web host. Open it in the browser and choose "Add to Home Screen". It is already set up as an offline-capable web app (`manifest.webmanifest`, `sw.js`).
- **iPhone / iPad app:** needs a Mac with Xcode. Copy `www` into a folder, then run `npm init -y`, `npm i @capacitor/core @capacitor/cli @capacitor/ios`, `npx cap init "Play & Learn" com.yourname.playlearn --web-dir=www`, `npx cap add ios`, `npx cap open ios`. The browser voice is used there automatically.
- **Amazon / Huawei and other Android stores** accept the same APK or AAB.

Android Studio itself only builds Android apps, so the iOS route above is separate.

## Project layout

```
app/src/main/java/.../MainActivity.kt   WebView host + text-to-speech bridge + back button
app/src/main/assets/www/                the whole app (index.html, css/, js/, audio/)
app/src/main/res/                       icons, theme, app name
build.gradle.kts, settings.gradle.kts   Gradle setup (AGP 8.7.3, Kotlin 2.0.21, Gradle 8.9)
```

## Notes

- The songs are traditional melodies played with a built-in music-box sound, so there are no copyright files to worry about. The pictures are the phone's own emoji, so they look slightly different on each brand of phone.
- "Say It" does not listen to the child (no microphone, so no permission prompts and no privacy issues). The child repeats aloud and a parent or teacher judges.
- The Gradle wrapper jar is not included (it is a binary file). Android Studio downloads Gradle itself from `gradle-wrapper.properties`. If you want a `gradlew` script, run `gradle wrapper` once in a terminal.
