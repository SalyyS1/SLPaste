$ErrorActionPreference='SilentlyContinue'
try{
$n=@('EcoPaste','eco-paste','SLPaste','slpaste')
Get-Process|?{$_.Id -ne $PID -and $n -contains $_.ProcessName}|%{Stop-Process -Id $_.Id -Force}
Start-Sleep -Milliseconds 600
$k='Software\Microsoft\Windows\CurrentVersion\Uninstall\*'
foreach($r in @("HKCU:\$k","HKLM:\$k","HKLM:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*")){
Get-ItemProperty $r|%{$dn=[string]$_.DisplayName;$kn=[string]$_.PSChildName
if(($dn -notmatch '^(EcoPaste|eco-paste|SLPaste)\b') -and ($kn -notmatch '^(EcoPaste|eco-paste|SLPaste|com\.ayangweb\.|vn\.salyyy\.slpaste)')){return}
$c=if($_.QuietUninstallString){[string]$_.QuietUninstallString}else{[string]$_.UninstallString}
if(-not $c){return}
if($c -match '(?i)msiexec'){
$g=if($kn -match '^\{[0-9A-Fa-f-]+\}$'){$kn}elseif($c -match '(\{[0-9A-Fa-f-]+\})'){$Matches[1]}else{$null}
if($g){$p=Start-Process msiexec.exe -ArgumentList "/x $g /qn /norestart" -WindowStyle Hidden -PassThru;if($p){[void]$p.WaitForExit(45000)}}
return}
$e=if($c -match '^\s*"([^"]+\.exe)"'){$Matches[1]}elseif($c -match '^\s*([^\s]+\.exe)'){$Matches[1]}else{$null}
if($e -and (Test-Path -LiteralPath $e)){
$d=[string]$_.InstallLocation;if(-not $d -or -not (Test-Path -LiteralPath $d)){$d=Split-Path -Parent $e};$d=$d.TrimEnd('\')
$cu=if($c -match '(?i)/currentuser'){'/currentuser '}else{''}
$p=Start-Process -FilePath $e -ArgumentList "$cu/S _?=$d" -WindowStyle Hidden -PassThru;if($p){[void]$p.WaitForExit(45000)}
Remove-Item -LiteralPath $e -Force
if($d -and (Test-Path -LiteralPath $d) -and ((Get-ChildItem -LiteralPath $d -Force|Measure-Object).Count -eq 0)){Remove-Item -LiteralPath $d -Force}
}}}
foreach($l in @((Join-Path ([Environment]::GetFolderPath('Desktop')) 'EcoPaste.lnk'),(Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs\EcoPaste.lnk'))){if(Test-Path -LiteralPath $l){Remove-Item -LiteralPath $l -Force}}
}catch{}
exit 0
