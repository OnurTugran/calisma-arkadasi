plugins {
    id("com.android.application")
}

android {
    namespace = "com.onur.calisma"
    compileSdk = 37

    defaultConfig {
        applicationId = "com.onur.calisma"
        minSdk = 31 // widget lists and checkboxes need Android 12
        targetSdk = 37
        versionCode = 1
        versionName = "1.0"
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

dependencies {
    testImplementation("junit:junit:4.13.2")
    testImplementation("org.json:json:20240303") // android.jar's org.json is a stub in local tests
}
