$ErrorActionPreference = 'Continue'
$exe = 'C:\Users\soeadeboee\Projects\web3\2026-12-23\glancara\05-app\src-tauri\target\release\glancara-desktop.exe'
$outDir = 'C:\Users\soeadeboee\Projects\web3\2026-12-23\glancara\05-app\proof-gui-app'
New-Item -ItemType Directory -Force -Path $outDir | Out-Null
$log = Join-Path $outDir 'gui-app-log.txt'
$png = Join-Path $outDir 'gui-app.png'
function Log($m) { $line = $m; Add-Content -Path $log -Value $line -Encoding UTF8 }
if (Test-Path $log) { Remove-Item $log -Force }
Log ("start " + (Get-Date -Format o))
$pre = @(Get-Process -Name 'glancara-desktop' -ErrorAction SilentlyContinue)
Log ("pre_existing_glancara_processes " + $pre.Count)
if ($pre.Count -gt 0) { Log 'ABORT pre-existing process'; exit 2 }
$item = Get-Item $exe
Log ("exe " + $exe)
Log ("size " + $item.Length + " mtime " + $item.LastWriteTime.ToString('o'))
$hash = (Get-FileHash $exe -Algorithm SHA256).Hash.ToLower()
Log ("sha256 " + $hash)

Add-Type -AssemblyName System.Drawing
Add-Type @"
using System;
using System.Runtime.InteropServices;
public class Win32Gui {
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int n);
  [DllImport("user32.dll")] public static extern bool BringWindowToTop(IntPtr h);
  [DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr h, IntPtr after, int x, int y, int cx, int cy, uint flags);
  [DllImport("user32.dll")] public static extern bool PrintWindow(IntPtr h, IntPtr hdc, uint flags);
  public struct RECT { public int Left; public int Top; public int Right; public int Bottom; }
}
"@

$p = Start-Process -FilePath $exe -PassThru
Log ("launched pid " + $p.Id + " at " + (Get-Date -Format o))
$deadline = (Get-Date).AddSeconds(40)
$handle = [IntPtr]::Zero
while ((Get-Date) -lt $deadline) {
  Start-Sleep -Milliseconds 500
  $p.Refresh()
  if ($p.HasExited) { Log ("exited_early code " + $p.ExitCode); break }
  if ($p.MainWindowHandle -ne [IntPtr]::Zero) { $handle = $p.MainWindowHandle; break }
}
if ($handle -eq [IntPtr]::Zero) {
  Log 'NO_WINDOW within 40s'
  if (-not $p.HasExited) { Stop-Process -Id $p.Id -Force -ErrorAction SilentlyContinue; Log 'forced_stop_no_window' }
  Log ("done " + (Get-Date -Format o))
  exit 3
}
for ($i = 0; $i -lt 12; $i++) {
  [Win32Gui]::ShowWindow($handle, 9) | Out-Null
  [Win32Gui]::ShowWindow($handle, 5) | Out-Null
  # HWND_TOPMOST=-1, force pos/size, SWP_SHOWWINDOW=0x0040
  [Win32Gui]::SetWindowPos($handle, [IntPtr](-1), 80, 60, 1280, 860, 0x0040) | Out-Null
  [Win32Gui]::BringWindowToTop($handle) | Out-Null
  [Win32Gui]::SetForegroundWindow($handle) | Out-Null
  Start-Sleep -Milliseconds 700
  $r0 = New-Object Win32Gui+RECT
  [Win32Gui]::GetWindowRect($handle, [ref]$r0) | Out-Null
  Log ("restore_try " + $i + " rect " + $r0.Left + "," + $r0.Top + " " + ($r0.Right-$r0.Left) + "x" + ($r0.Bottom-$r0.Top))
  if (($r0.Right-$r0.Left) -gt 800 -and $r0.Left -gt -1000) { break }
}
# Capture several frames fast, re-asserting restore/topmost before each,
# because the window keeps getting minimized a few seconds after opening.
for ($f = 1; $f -le 4; $f++) {
  [Win32Gui]::ShowWindow($handle, 9) | Out-Null
  [Win32Gui]::SetWindowPos($handle, [IntPtr](-1), 80, 60, 1280, 860, 0x0040) | Out-Null
  [Win32Gui]::BringWindowToTop($handle) | Out-Null
  [Win32Gui]::SetForegroundWindow($handle) | Out-Null
  Start-Sleep -Milliseconds 600
  $rf = New-Object Win32Gui+RECT
  [Win32Gui]::GetWindowRect($handle, [ref]$rf) | Out-Null
  $wf = $rf.Right - $rf.Left; $hf = $rf.Bottom - $rf.Top
  Log ("frame_try " + $f + " rect " + $rf.Left + "," + $rf.Top + " " + $wf + "x" + $hf)
  if ($wf -gt 800 -and $rf.Left -gt -1000) {
    $pf = Join-Path $outDir ("gui-app-frame" + $f + ".png")
    $bf = New-Object System.Drawing.Bitmap($wf, $hf)
    $gf = [System.Drawing.Graphics]::FromImage($bf)
    $gf.CopyFromScreen($rf.Left, $rf.Top, 0, 0, $bf.Size)
    $bf.Save($pf, [System.Drawing.Imaging.ImageFormat]::Png)
    $gf.Dispose(); $bf.Dispose()
    $inf = Get-Item $pf
    Log ("frame " + $f + " " + $pf + " size " + $inf.Length + " sha256 " + (Get-FileHash $pf -Algorithm SHA256).Hash.ToLower())
  }
  Start-Sleep -Milliseconds 900
}
$p.Refresh()
$rect = New-Object Win32Gui+RECT
[Win32Gui]::GetWindowRect($handle, [ref]$rect) | Out-Null
$w = $rect.Right - $rect.Left; $h = $rect.Bottom - $rect.Top
Log ("window pid " + $p.Id + " name " + $p.ProcessName + " session " + $p.SessionId + " title [" + $p.MainWindowTitle + "] handle " + $handle + " rect " + $rect.Left + "," + $rect.Top + " " + $w + "x" + $h)
if ($w -gt 0 -and $h -gt 0) {
  $bmp = New-Object System.Drawing.Bitmap($w, $h)
  $gfx = [System.Drawing.Graphics]::FromImage($bmp)
  $gfx.CopyFromScreen($rect.Left, $rect.Top, 0, 0, $bmp.Size)
  $bmp.Save($png, [System.Drawing.Imaging.ImageFormat]::Png)
  $gfx.Dispose(); $bmp.Dispose()
  $pi = Get-Item $png
  $ph = (Get-FileHash $png -Algorithm SHA256).Hash.ToLower()
  Log ("screenshot " + $png + " size " + $pi.Length + " " + $w + "x" + $h + " sha256 " + $ph + " at " + (Get-Date -Format o))
  $png2 = Join-Path $outDir 'gui-app-printwindow.png'
  $bmp2 = New-Object System.Drawing.Bitmap($w, $h)
  $gfx2 = [System.Drawing.Graphics]::FromImage($bmp2)
  $hdc = $gfx2.GetHdc()
  $pw = [Win32Gui]::PrintWindow($handle, $hdc, 2)
  $gfx2.ReleaseHdc($hdc)
  $bmp2.Save($png2, [System.Drawing.Imaging.ImageFormat]::Png)
  $gfx2.Dispose(); $bmp2.Dispose()
  $pi2 = Get-Item $png2
  $ph2 = (Get-FileHash $png2 -Algorithm SHA256).Hash.ToLower()
  Log ("printwindow ok " + $pw + " " + $png2 + " size " + $pi2.Length + " sha256 " + $ph2)
} else {
  Log 'BAD_RECT no screenshot'
}
# HWND_NOTOPMOST=-2
[Win32Gui]::SetWindowPos($handle, [IntPtr](-2), 0, 0, 0, 0, 0x0043) | Out-Null
$closed = $p.CloseMainWindow()
Log ("closeMainWindow " + $closed)
$exited = $p.WaitForExit(10000)
Log ("wait_exit_10s " + $exited)
if (-not $exited) {
  Stop-Process -Id $p.Id -Force -ErrorAction SilentlyContinue
  Start-Sleep -Seconds 2
  Log 'forced_stop_after_close_timeout'
} else {
  Log ("exit_code " + $p.ExitCode)
}
Start-Sleep -Seconds 2
$left = @(Get-Process -Name 'glancara-desktop' -ErrorAction SilentlyContinue)
Log ("leftover_glancara_processes " + $left.Count)
Log ("done " + (Get-Date -Format o))
