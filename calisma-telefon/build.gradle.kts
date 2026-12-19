plugins {
    id("com.android.application") version "9.1.1" apply false
}

// The project folder's path is long; build outputs past Windows' 260-character limit break aapt2, so build in TEMP.
allprojects {
    layout.buildDirectory.set(file(System.getenv("TEMP") + "/ct-android/" + name))
}
