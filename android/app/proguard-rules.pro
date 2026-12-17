# Keep Compose and Kotlin classes intact under R8
-keepclassmembers class * {
    @androidx.annotation.Keep <methods>;
}
-dontwarn kotlin.Metadata
