import java.util.Properties

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
    id("io.github.takahirom.roborazzi")
}

fun ayar(ad: String) = (findProperty(ad) as String?).orEmpty()

// İmza bilgisi depoda tutulmaz: rontgen/imza.properties (dosya, parola, takma_ad)
val imza = Properties().apply {
    rootProject.file("imza.properties").takeIf { it.exists() }?.inputStream()?.use { load(it) }
}

android {
    namespace = "com.tkbilgin.rontgen"
    compileSdk = 36
    defaultConfig {
        applicationId = "com.tkbilgin.testter" // Mağazadaki paket adı; kod paketi (namespace) ayrıdır ve rontgen kalır.
        minSdk = 24
        targetSdk = 36
        versionCode = 14
        versionName = "1.8.0"
        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }
    // magaza: reklam + tek seferlik satın alma, Play'e yüklenir. premium: her şey açık, elden kurulur, Play'e yüklenmez.
    flavorDimensions += "surum"
    productFlavors {
        create("magaza") {
            dimension = "surum"; isDefault = true
            manifestPlaceholders["admobUygulama"] = ayar("ADMOB_UYGULAMA")
            buildConfigField("String", "ADMOB_BANNER", "\"${ayar("ADMOB_BANNER")}\"")
            buildConfigField("String", "ADMOB_GECIS", "\"${ayar("ADMOB_GECIS")}\"")
            buildConfigField("String", "PLAY_LISANS", "\"${ayar("PLAY_LISANS")}\"")
            buildConfigField("String", "FORUM_KONU", "\"${ayar("FORUM_KONU")}\"")
        }
        create("premium") {
            dimension = "surum"; applicationIdSuffix = ".premium" // Mağaza sürümüyle yan yana kurulabilsin
            buildConfigField("String", "FORUM_KONU", "\"${ayar("FORUM_KONU_PREMIUM")}\"")
        }
    }
    signingConfigs {
        if (!imza.isEmpty) create("yukleme") {
            storeFile = rootProject.file(imza.getProperty("dosya"))
            storePassword = imza.getProperty("parola")
            keyAlias = imza.getProperty("takma_ad")
            keyPassword = imza.getProperty("parola")
        }
    }
    buildTypes {
        // Kendi reklamına geliştirirken dokunmak AdMob hesabını kapattırabilir: debug'da Google'ın test kimlikleri.
        debug {
            manifestPlaceholders["admobUygulama"] = "ca-app-pub-3940256099942544~3347511713"
            buildConfigField("String", "ADMOB_BANNER", "\"ca-app-pub-3940256099942544/9214589741\"")
            buildConfigField("String", "ADMOB_GECIS", "\"ca-app-pub-3940256099942544/1033173712\"")
        }
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            signingConfig = signingConfigs.findByName("yukleme")
        }
    }
    buildFeatures { compose = true; buildConfig = true; aidl = true }
    compileOptions { isCoreLibraryDesugaringEnabled = true; sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
    androidResources { localeFilters += listOf("tr", "en") }
    testOptions { unitTests { isIncludeAndroidResources = true; all { it.maxParallelForks = 2; it.maxHeapSize = "2g" } } }
}

kotlin { compilerOptions { jvmTarget.set(org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17) } }

dependencies {
    coreLibraryDesugaring("com.android.tools:desugar_jdk_libs:2.1.5") // Android 7: java.time
    implementation(platform("androidx.compose:compose-bom:2026.03.01"))
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.foundation:foundation")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.activity:activity-compose:1.12.4")
    implementation("androidx.core:core-ktx:1.17.0")
    implementation("androidx.lifecycle:lifecycle-runtime-compose:2.10.0")
    "magazaImplementation"("com.android.billingclient:billing:9.2.1")
    "magazaImplementation"("com.google.android.gms:play-services-ads:25.6.0")
    "magazaImplementation"("com.google.android.ump:user-messaging-platform:4.0.0")
    implementation("dev.rikka.shizuku:api:13.1.5")
    implementation("dev.rikka.shizuku:provider:13.1.5")

    testImplementation("junit:junit:4.13.2")
    testImplementation("org.robolectric:robolectric:4.16")
    testImplementation("androidx.test.ext:junit:1.3.0")
    testImplementation("androidx.compose.ui:ui-test-junit4")
    testImplementation("io.github.takahirom.roborazzi:roborazzi:1.59.0")
    testImplementation("io.github.takahirom.roborazzi:roborazzi-compose:1.59.0")
    androidTestImplementation("androidx.test:runner:1.7.0")
    androidTestImplementation("androidx.test.ext:junit:1.3.0")
    debugImplementation("androidx.compose.ui:ui-test-manifest")
}
