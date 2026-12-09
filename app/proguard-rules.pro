# The page talks to Kotlin through this bridge, so its methods must keep their names if you turn minify on.
-keepclassmembers class com.kidslearn.playlearn.MainActivity$TtsBridge {
    @android.webkit.JavascriptInterface <methods>;
}
