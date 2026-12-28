param(
  [switch]$Revert,
  [string]$HostsPath = "$env:SystemRoot\System32\drivers\etc\hosts"
)

$ErrorActionPreference = 'Stop'
$start = '# >>> migu-adblock >>>'
$end   = '# <<< migu-adblock <<<'
$domains = @(
  'ggxwb.miguvideo.com',
  'ggicwb.miguvideo.com',
  'ggmk.miguvideo.com',
  'ggv.cmvideo.cn',
  'display-h5-sc.miguvideo.com',
  'display2-h5-sc.miguvideo.com',
  'display-sc.miguvideo.com',
  'display2-sc.miguvideo.com'
)

if (-not (Test-Path -LiteralPath $HostsPath)) { throw "hosts 文件不存在: $HostsPath" }
$lines = [System.Collections.Generic.List[string]]::new()
$lines.AddRange([string[]](Get-Content -LiteralPath $HostsPath -Encoding ASCII))

$filtered = [System.Collections.Generic.List[string]]::new()
$skip = $false
foreach ($l in $lines) {
  if ($l.Trim() -eq $start) { $skip = $true; continue }
  if ($l.Trim() -eq $end)   { $skip = $false; continue }
  if (-not $skip) { $filtered.Add($l) }
}

if ($Revert) {
  Set-Content -LiteralPath $HostsPath -Value $filtered -Encoding ASCII
  Write-Host "[migu-adblock] 已从 $HostsPath 移除屏蔽条目"
} else {
  $filtered.Add($start)
  foreach ($d in $domains) { $filtered.Add("0.0.0.0 $d") }
  $filtered.Add($end)
  Set-Content -LiteralPath $HostsPath -Value $filtered -Encoding ASCII
  Write-Host "[migu-adblock] 已写入 $($domains.Count) 条屏蔽记录到 $HostsPath"
}

try { ipconfig /flushdns | Out-Null } catch {}
