# Builds IronLog.apk without Gradle: aapt2 -> javac -> d8 -> zipalign -> apksigner.
# Needs the Android SDK (build-tools 35, platform android-35) and a JDK 17.
# The signing key lives in %USERPROFILE%\.ironlog (never in the repo). Keep it: Android
# only installs updates signed with the same key.
param([int]$VersionCode = 1, [string]$VersionName = "1.0")
$ErrorActionPreference = "Continue"  # native tools write notes to stderr; we check $LASTEXITCODE instead

$here  = $PSScriptRoot
$web   = Split-Path $here -Parent
$sdk   = if ($env:ANDROID_HOME) { $env:ANDROID_HOME } else { "$env:LOCALAPPDATA\Android\Sdk" }
$bt    = "$sdk\build-tools\35.0.0"
$jar   = "$sdk\platforms\android-35\android.jar"
if (-not $env:JAVA_HOME) {
  $env:JAVA_HOME = (Get-ChildItem "$env:LOCALAPPDATA\jdk" -Directory | Sort-Object Name -Descending | Select-Object -First 1).FullName
}
$env:PATH = "$env:JAVA_HOME\bin;$env:PATH"
$out = "$here\build"
Remove-Item $out -Recurse -Force -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Force "$out\assets", "$out\res\mipmap", "$out\classes", "$out\dex" | Out-Null

# 1. Web app -> assets (offline copy; no service worker needed inside the app)
foreach ($f in "index.html", "demos.js", "icon-192.png", "icon-512.png", "icon-180.png") { Copy-Item "$web\$f" "$out\assets\" }
$html = Get-Content "$out\assets\index.html" -Raw -Encoding UTF8
$html = $html -replace 'demos\.js\?v=\d+', 'demos.js'
[IO.File]::WriteAllText("$out\assets\index.html", $html, (New-Object Text.UTF8Encoding $false))
Copy-Item "$web\icon-192.png" "$out\res\mipmap\ic_launcher.png"

# 2. Resources + manifest
& "$bt\aapt2.exe" compile --dir "$out\res" -o "$out\res.zip"
& "$bt\aapt2.exe" link -o "$out\unsigned.apk" -I $jar --manifest "$here\AndroidManifest.xml" -R "$out\res.zip" -A "$out\assets" `
   --min-sdk-version 29 --target-sdk-version 34 --version-code $VersionCode --version-name $VersionName
if ($LASTEXITCODE) { throw "aapt2 link failed" }

# 3. Java -> dex
$src = Get-ChildItem "$here\src" -Recurse -Filter *.java | ForEach-Object FullName
& javac -nowarn -source 11 -target 11 -classpath $jar -d "$out\classes" $src
if ($LASTEXITCODE) { throw "javac failed" }
$classes = Get-ChildItem "$out\classes" -Recurse -Filter *.class | ForEach-Object FullName
& "$bt\d8.bat" --release --lib $jar --min-api 29 --output "$out\dex" $classes
if ($LASTEXITCODE) { throw "d8 failed" }
python -I -c "import zipfile,sys; z=zipfile.ZipFile(sys.argv[1],'a'); z.write(sys.argv[2],'classes.dex'); z.close()" "$out\unsigned.apk" "$out\dex\classes.dex"

# 4. Align + sign
& "$bt\zipalign.exe" -p -f 4 "$out\unsigned.apk" "$out\aligned.apk"
$keyDir = "$env:USERPROFILE\.ironlog"
$ks = "$keyDir\release.jks"; $pwFile = "$keyDir\keystore-password.txt"
if (-not (Test-Path $ks)) {
  New-Item -ItemType Directory -Force $keyDir | Out-Null
  $pw = -join ((48..57) + (65..90) + (97..122) | Get-Random -Count 24 | ForEach-Object { [char]$_ })
  Set-Content $pwFile $pw -NoNewline
  & keytool -genkeypair -keystore $ks -alias ironlog -keyalg RSA -keysize 2048 -validity 10000 `
     -storepass $pw -keypass $pw -dname "CN=IronLog" 2>&1 | Out-Null
  Write-Host "Created signing key in $keyDir (back it up!)"
}
$pw = Get-Content $pwFile -Raw
& "$bt\apksigner.bat" sign --ks $ks --ks-key-alias ironlog --ks-pass "pass:$pw" --key-pass "pass:$pw" --out "$web\IronLog.apk" "$out\aligned.apk"
if ($LASTEXITCODE) { throw "apksigner failed" }
& "$bt\apksigner.bat" verify "$web\IronLog.apk"
if ($LASTEXITCODE) { throw "verify failed" }
Remove-Item "$web\IronLog.apk.idsig" -ErrorAction SilentlyContinue
Write-Host "Built $web\IronLog.apk ($([math]::Round((Get-Item "$web\IronLog.apk").Length/1KB)) KB)"
