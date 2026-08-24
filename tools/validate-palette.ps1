# PowerShell port of dataviz skill's validate_palette.js — same math, same thresholds.
# Usage: powershell -File validate-palette.ps1 "#e34948,#2a78d6,#eda100,#008300,#4a3aa7" -mode light -surface "#fcfcfb"

param(
  [Parameter(Mandatory = $true)][string]$Palette,
  [string]$Mode = "light",
  [string]$Surface = ""
)

$BAND = @{ light = @(0.43, 0.77); dark = @(0.48, 0.67) }
$CHROMA_FLOOR = 0.10
$CVD_TARGET = 8.0; $CVD_FLOOR = 6.0
$NORMAL_FLOOR = 15.0
$CONTRAST_MIN = 3.0
$DEFAULT_SURFACE = @{ light = "#fcfcfb"; dark = "#1a1a19" }

$MACHADO = @{
  protan = @(@(0.152286, 1.052583, -0.204868), @(0.114503, 0.786281, 0.099216), @(-0.003882, -0.048116, 1.051998))
  deutan = @(@(0.367322, 0.860646, -0.227968), @(0.280085, 0.672501, 0.047413), @(-0.011820, 0.042940, 0.968881))
  tritan = @(@(1.255528, -0.076749, -0.178779), @(-0.078411, 0.930809, 0.147602), @(0.004733, 0.691367, 0.303900))
}

function HexToLin([string]$h) {
  $h = $h.TrimStart('#')
  $c = 0, 2, 4 | ForEach-Object { [Convert]::ToInt32($h.Substring($_, 2), 16) / 255.0 }
  return @($c | ForEach-Object { if ($_ -le 0.04045) { $_ / 12.92 } else { [Math]::Pow(($_ + 0.055) / 1.055, 2.4) } })
}

function OKLabFromLin([double[]]$rgb) {
  $l = [Math]::Pow(0.4122214708 * $rgb[0] + 0.5363325363 * $rgb[1] + 0.0514459929 * $rgb[2], 1.0 / 3)
  $m = [Math]::Pow(0.2119034982 * $rgb[0] + 0.6806995451 * $rgb[1] + 0.1073969566 * $rgb[2], 1.0 / 3)
  $s = [Math]::Pow(0.0883024619 * $rgb[0] + 0.2817188376 * $rgb[1] + 0.6299787005 * $rgb[2], 1.0 / 3)
  return @(
    (0.2104542553 * $l + 0.7936177850 * $m - 0.0040720468 * $s),
    (1.9779984951 * $l - 2.4285922050 * $m + 0.4505937099 * $s),
    (0.0259040371 * $l + 0.7827717662 * $m - 0.8086757660 * $s)
  )
}

function Simulate($rgb, $M) {
  $r = $rgb[0]; $g = $rgb[1]; $b = $rgb[2]
  return @(
    ([Math]::Max(0.0, [Math]::Min(1.0, $M[0][0] * $r + $M[0][1] * $g + $M[0][2] * $b))),
    ([Math]::Max(0.0, [Math]::Min(1.0, $M[1][0] * $r + $M[1][1] * $g + $M[1][2] * $b))),
    ([Math]::Max(0.0, [Math]::Min(1.0, $M[2][0] * $r + $M[2][1] * $g + $M[2][2] * $b)))
  )
}

function DeltaE([string]$h1, [string]$h2, [string]$kind) {
  $rgb1 = HexToLin $h1
  $rgb2 = HexToLin $h2
  if ($kind) {
    $rgb1 = Simulate $rgb1 ($MACHADO[$kind])
    $rgb2 = Simulate $rgb2 ($MACHADO[$kind])
  }
  $a = OKLabFromLin $rgb1
  $b = OKLabFromLin $rgb2
  return 100.0 * [Math]::Sqrt([Math]::Pow($a[0] - $b[0], 2) + [Math]::Pow($a[1] - $b[1], 2) + [Math]::Pow($a[2] - $b[2], 2))
}

function RelLum([string]$h) {
  $rgb = HexToLin $h
  return 0.2126 * $rgb[0] + 0.7152 * $rgb[1] + 0.0722 * $rgb[2]
}

function Contrast([string]$a, [string]$b) {
  $la = RelLum $a; $lb = RelLum $b
  $hi = [Math]::Max($la, $lb); $lo = [Math]::Min($la, $lb)
  return ($hi + 0.05) / ($lo + 0.05)
}

$colors = @($Palette -split ',' | ForEach-Object { $_.Trim() })
$surface = if ($Surface) { $Surface } else { $DEFAULT_SURFACE[$Mode] }
$ok = $true
$failCount = 0

function Report([string]$name, [string]$state, [string]$detail) {
  $script:failCount++
  Write-Host ("  [{0}] {1,-22} {2}" -f $state.PadRight(4), $name, $detail)
}

Write-Host ("Palette (mode $Mode, surface $surface): {0} slots" -f $colors.Count)

# 2. Lightness band
$lo = $BAND[$Mode][0]; $hi = $BAND[$Mode][1]
$off = @()
foreach ($c in $colors) {
  $L = (OKLabFromLin (HexToLin $c))[0]
  if ($L -lt $lo -or $L -gt $hi) { $off += ("{0}(L={1})" -f $c, $L.ToString('0.000')) }
}
if ($off.Count) { $ok = $false; Report "Lightness band" "FAIL" ("outside band: {0}" -f ($off -join ', ')) }
else { Report "Lightness band" "PASS" ("all {0} inside L {1}-{2}" -f $colors.Count, $lo, $hi) }

# 3. Chroma floor
$lowc = @()
foreach ($c in $colors) {
  $oklab = OKLabFromLin (HexToLin $c)
  $C = [Math]::Sqrt($oklab[1] * $oklab[1] + $oklab[2] * $oklab[2])
  if ($C -lt $CHROMA_FLOOR) { $lowc += ("{0}(C={1})" -f $c, $C.ToString('0.000')) }
}
if ($lowc.Count) { $ok = $false; Report "Chroma floor" "FAIL" ("reads gray: {0}" -f ($lowc -join ', ')) }
else { Report "Chroma floor" "PASS" ("all >= {0}" -f $CHROMA_FLOOR) }

# 4. CVD separation (adjacent) + 4b normal-vision floor
$worst = @(1e9, '', '', '')
$nworst = @(1e9, '', '')
for ($i = 0; $i -lt $colors.Count - 1; $i++) {
  foreach ($kind in @('protan', 'deutan')) {
    $d = DeltaE $colors[$i] $colors[$i + 1] $kind
    if ($d -lt $worst[0]) { $worst = @($d, $kind, $colors[$i], $colors[$i + 1]) }
  }
  $dn = DeltaE $colors[$i] $colors[$i + 1] ''
  if ($dn -lt $nworst[0]) { $nworst = @($dn, $colors[$i], $colors[$i + 1]) }
}
$tritanMin = 99.0
for ($i = 0; $i -lt $colors.Count - 1; $i++) { $d = DeltaE $colors[$i] $colors[$i + 1] 'tritan'; if ($d -lt $tritanMin) { $tritanMin = $d } }
$wd = $worst[0]
if ($wd -ge $CVD_TARGET) { Report "CVD separation" "PASS" ("worst adjacent {0}<->{1} {2} ({3}) . tritan {4}" -f $worst[3], $worst[2], $wd.ToString('0.0'), $worst[1], $tritanMin.ToString('0.0')) }
elseif ($wd -ge $CVD_FLOOR) { Report "CVD separation" "WARN" ("floor band (needs labels/gaps): worst {0}<->{1} {2} ({3}) . tritan {4}" -f $worst[3], $worst[2], $wd.ToString('0.0'), $worst[1], $tritanMin.ToString('0.0')) }
else { $ok = $false; Report "CVD separation" "FAIL" ("worst {0}<->{1} {2} ({3})" -f $worst[3], $worst[2], $wd.ToString('0.0'), $worst[1]) }

$nd = $nworst[0]
if ($nd -ge $NORMAL_FLOOR) { Report "Normal-vision floor" "PASS" ("worst {0}<->{1} {2}" -f $nworst[2], $nworst[1], $nd.ToString('0.0')) }
else { $ok = $false; Report "Normal-vision floor" "FAIL" ("worst {0}<->{1} {2} -- hard gate" -f $nworst[2], $nworst[1], $nd.ToString('0.0')) }

# 5. Contrast vs surface (relief = legal with visible labels / table view)
$low = @()
foreach ($c in $colors) { $cr = Contrast $c $surface; if ($cr -lt $CONTRAST_MIN) { $low += ("{0}({1}:1)" -f $c, $cr.ToString('0.00')) } }
if ($low.Count) { Report "Contrast vs surface" "WARN" ("relief required: {0}" -f ($low -join ', ')) }
else { Report "Contrast vs surface" "PASS" ("all >= {0}:1" -f $CONTRAST_MIN) }

if ($ok) { Write-Host "`n  -> ALL CHECKS PASS" } else { Write-Host "`n  -> FAILED -- fix the marked checks"; exit 1 }
