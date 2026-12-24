$ErrorActionPreference = 'Continue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$repoDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $repoDir
$log = Join-Path $repoDir '_pages_result.txt'
"start $(Get-Date -Format o)" | Out-File $log -Encoding utf8

$raw = "protocol=https`nhost=github.com`n" | git credential fill
$map = @{}
foreach ($l in $raw) {
  $i = $l.IndexOf('=')
  if ($i -gt 0) { $map[$l.Substring(0, $i)] = $l.Substring($i + 1) }
}
$tok = $map['password']

if (-not $tok) {
  'ERROR no credential token' | Out-File $log -Append -Encoding utf8
  exit 1
}

$H = @{
  Authorization = "Bearer $tok"
  Accept        = 'application/vnd.github+json'
  'X-GitHub-Api-Version' = '2022-11-28'
  'User-Agent'  = 'macerov-deploy'
}

try {
  $p = Invoke-RestMethod -Method Post -Uri https://api.github.com/repos/4bhinav/macerov/pages -Headers $H -ContentType 'application/json' -Body '{"source":{"branch":"gh-pages","path":"/"}}'
  "PAGES_ENABLED $($p.html_url) status=$($p.status)" | Out-File $log -Append -Encoding utf8
} catch {
  $body = ''
  try { $body = $_.ErrorDetails.Message } catch {}
  if ($body -match 'already exists|已存在') {
    'PAGES_EXISTS' | Out-File $log -Append -Encoding utf8
  } else {
    "PAGES_ERR body=$body ex=$($_.Exception.Message)" | Out-File $log -Append -Encoding utf8
  }
}

try {
  $info = Invoke-RestMethod -Method Get -Uri https://api.github.com/repos/4bhinav/macerov/pages -Headers $H
  "PAGES_INFO url=$($info.html_url) status=$($info.status) source=$($info.source.branch)" | Out-File $log -Append -Encoding utf8
} catch {
  "PAGES_INFO_ERR $($_.Exception.Message)" | Out-File $log -Append -Encoding utf8
}
'done' | Out-File $log -Append -Encoding utf8
