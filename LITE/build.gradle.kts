import java.util.Properties

plugins {
    id("com.android.application") version "9.3.1"
}

val signingFile = File(
    System.getenv("DRACO_CALCULATOR_KEY_PROPERTIES")
        ?: error("DRACO_CALCULATOR_KEY_PROPERTIES is not set")
)
val signing = Properties().apply { signingFile.inputStream().use { load(it) } }

// Same version as the full app.
val appVersion = Regex("""(?m)^version:\s*([\d.]+)(?:\+(\d+))?""")
    .find(file("../FLUTTER/pubspec.yaml").readText())!!

android {
    namespace = "com.cageddragon.draco_calculator.lite"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.cageddragon.draco_calculator.lite"
        minSdk = 24
        targetSdk = 36
        versionName = appVersion.groupValues[1]
        versionCode = appVersion.groupValues[2].toIntOrNull() ?: 1
    }

    signingConfigs {
        create("release") {
            keyAlias = signing.getProperty("keyAlias")
            keyPassword = signing.getProperty("keyPassword")
            storePassword = signing.getProperty("storePassword")
            val store = File(signing.getProperty("storeFile"))
            storeFile = if (store.isAbsolute) store else File(signingFile.parentFile, store.path)
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"))
            signingConfig = signingConfigs.getByName("release")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}
