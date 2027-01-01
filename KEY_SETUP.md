# Android signing key setup

The build script keeps signing secrets outside the repository at:

`D:\PRODUCT_KEYS\DRACO-CALCULATOR`

For production Android signing, place these files in that folder:

- `key.properties`
- Your private upload keystore (for example, `upload-keystore.jks`)

Example `key.properties` contents (replace every placeholder locally; never commit this file):

```properties
storePassword=YOUR_STORE_PASSWORD
keyPassword=YOUR_KEY_PASSWORD
keyAlias=YOUR_KEY_ALIAS
storeFile=upload-keystore.jks
```

The `storeFile` path may be absolute or relative to `D:\PRODUCT_KEYS\DRACO-CALCULATOR`. The build script passes the external `key.properties` path to Gradle through the current PowerShell process environment; neither the properties file nor the keystore is copied into the repository or installer outputs.

When `key.properties` is absent, the script can still create debug-signed Android artifacts for internal testing. Those files are named `DEBUG-SIGNED-TEST-ONLY` and must not be published to an app store. Use `-RequireAndroidSigning` to make a production signing key mandatory.

Keep this directory private and backed up securely. Do not upload signing files into source control, a public ZIP, or a shared deployment folder.
