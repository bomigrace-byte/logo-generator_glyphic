# Lists every installed font family with the glyph coverage and OpenType
# weights the app needs. Written by scripts/local-fonts.ts; run that instead.
param([Parameter(Mandatory = $true)][string]$Path)

Add-Type -AssemblyName PresentationCore

$rows = @{}
$dirs = @("$env:WINDIR\Fonts", "$env:LOCALAPPDATA\Microsoft\Windows\Fonts")
$en = [System.Globalization.CultureInfo]::GetCultureInfo('en-US')

foreach ($dir in $dirs) {
  if (-not (Test-Path $dir)) { continue }
  foreach ($tf in [System.Windows.Media.Fonts]::GetTypefaces($dir)) {
    $gt = $null
    try { $ok = $tf.TryGetGlyphTypeface([ref]$gt) } catch { $ok = $false }
    if (-not $ok -or $null -eq $gt) { continue }

    $name = $null
    if ($gt.FamilyNames.ContainsKey($en)) { $name = $gt.FamilyNames[$en] }
    if (-not $name) { $name = ($gt.FamilyNames.Values | Select-Object -First 1) }
    if (-not $name) { continue }

    if (-not $rows.ContainsKey($name)) {
      $rows[$name] = @{
        hangul  = $false
        latin   = $false
        weights = New-Object 'System.Collections.Generic.HashSet[int]'
      }
    }
    $r = $rows[$name]
    if ($gt.CharacterToGlyphMap.ContainsKey(0xAC00)) { $r.hangul = $true }
    if ($gt.CharacterToGlyphMap.ContainsKey(0x0041)) { $r.latin = $true }
    [void]$r.weights.Add($gt.Weight.ToOpenTypeWeight())
  }
}

$lines = foreach ($k in ($rows.Keys | Sort-Object)) {
  $r = $rows[$k]
  if (-not ($r.hangul -or $r.latin)) { continue }
  $w = (($r.weights | Sort-Object) -join ',')
  "$k`t$([int]$r.latin)`t$([int]$r.hangul)`t$w"
}

$lines | Out-File -FilePath $Path -Encoding utf8
Write-Host ("families=" + $rows.Count + " withLetters=" + @($lines).Count)
