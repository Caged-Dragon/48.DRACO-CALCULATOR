import java.util.Properties

plugins {
    id("com.android.application")
    // The Flutter Gradle Plugin must be applied after the Android and Kotlin Gradle plugins.
    id("dev.flutter.flutter-gradle-plugin")
}

// Signing credentials live outside the repository. The release script points
// DRACO_CALCULATOR_KEY_PROPERTIES at the private key.properties file.
val signingFile: File = System.getenv("DRACO_CALCULATOR_KEY_PROPERTIES")?.let { File(it) }
    ?: rootProject.file("key.properties")
val signing = Properties().apply {
    if (signingFile.exists()) signingFile.inputStream().use { load(it) }
}
val keyStoreFile: File? = signing.getProperty("storeFile")?.let {
    val candidate = File(it)
    if (candidate.isAbsolute) candidate else File(signingFile.parentFile, it)
}
val hasProductionSigning = keyStoreFile?.exists() == true &&
    listOf("storePassword", "keyPassword", "keyAlias").all { !signing.getProperty(it).isNullOrBlank() }

android {
    namespace = "com.cageddragon.draco_calculator"
    compileSdk = flutter.compileSdkVersion
    ndkVersion = flutter.ndkVersion

    // Compressed native libraries make a much smaller download.
    packaging {
        jniLibs {
            useLegacyPackaging = true
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    defaultConfig {
        applicationId = "com.cageddragon.draco_calculator"
        minSdk = flutter.minSdkVersion
        targetSdk = flutter.targetSdkVersion
        // Both values come from `version:` in pubspec.yaml.
        versionCode = flutter.versionCode
        versionName = flutter.versionName
    }

    signingConfigs {
        if (hasProductionSigning) {
            create("release") {
                keyAlias = signing.getProperty("keyAlias")
                keyPassword = signing.getProperty("keyPassword")
                storeFile = keyStoreFile
                storePassword = signing.getProperty("storePassword")
            }
        }
    }

    buildTypes {
        release {
            // Debug signing is for local testing only; the release script never publishes it.
            signingConfig = signingConfigs.getByName(if (hasProductionSigning) "release" else "debug")
        }
    }
}

kotlin {
    compilerOptions {
        jvmTarget = org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17
    }
}

flutter {
    source = "../.."
}
