plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

// La PWA (cartella principale del repo) viene copiata dentro l'APK a ogni build:
// basta modificare i file web e l'app Android si aggiorna di conseguenza.
val webRoot = rootProject.projectDir.parentFile
val webOut = layout.buildDirectory.dir("webassets").get().asFile

val copyWeb by tasks.registering(Sync::class) {
    from(webRoot) {
        include("index.html", "manifest.json", "css/**", "js/**", "vendor/**", "icons/**")
    }
    into(File(webOut, "www"))
}

android {
    namespace = "it.tihlt.giappone"
    compileSdk = 35

    defaultConfig {
        applicationId = "it.tihlt.giappone"
        minSdk = 26
        targetSdk = 35
        versionCode = (System.getenv("GITHUB_RUN_NUMBER") ?: "1").toInt()
        versionName = "1.0." + (System.getenv("GITHUB_RUN_NUMBER") ?: "0")
    }

    // Chiave fissa inclusa nel progetto: ogni nuovo APK si installa sopra
    // il precedente senza perdere i dati (stesso schema dell'app Palestra).
    signingConfigs {
        create("fixed") {
            storeFile = file("giappone.keystore")
            storePassword = "giappone"
            keyAlias = "giappone"
            keyPassword = "giappone"
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfig = signingConfigs.getByName("fixed")
        }
        debug {
            signingConfig = signingConfigs.getByName("fixed")
        }
    }

    sourceSets["main"].assets.srcDir(webOut)

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
}

tasks.named("preBuild") { dependsOn(copyWeb) }

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.activity:activity-ktx:1.9.3")
    implementation("androidx.webkit:webkit:1.12.1")
}
