$ErrorActionPreference = 'Continue'
$exe = 'C:\Users\soeadeboee\Projects\web3\2026-12-23\glancara\05-app\src-tauri\target\release\glancara-desktop.exe'
$outDir = 'C:\Users\soeadeboee\Projects\web3\2026-12-23\glancara\05-app\proof-gui-interactive'
$log = Join-Path $outDir 'gui-validator-log.txt'
if (Test-Path $log) { Remove-Item $log -Force }
function Log($m) { Add-Content -Path $log -Value $m -Encoding UTF8 }
Log ("start " + (Get-Date -Format o))
$pre = @(Get-Process -Name 'glancara-desktop' -ErrorAction SilentlyContinue)
Log ("pre_existing " + $pre.Count)
if ($pre.Count -gt 0) { Log 'ABORT'; exit 2 }
Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName UIAutomationClient
Add-Type -AssemblyName UIAutomationTypes
Add-Type @"
using System;
using System.Runtime.InteropServices;
public class Win32Gui3 {
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int n);
  [DllImport("user32.dll")] public static extern bool BringWindowToTop(IntPtr h);
  [DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr h, IntPtr after, int x, int y, int cx, int cy, uint flags);
  [DllImport("user32.dll")] public static extern bool SetCursorPos(int x, int y);
  [DllImport("user32.dll")] public static extern void mouse_event(uint f, uint dx, uint dy, uint d, IntPtr e);
  public struct RECT { public int Left; public int Top; public int Right; public int Bottom; }
}
"@
$p = Start-Process -FilePath $exe -PassThru
Log ("launched pid " + $p.Id + " at " + (Get-Date -Format o))
$handle = [IntPtr]::Zero
$deadline = (Get-Date).AddSeconds(40)
while ((Get-Date) -lt $deadline) {
  Start-Sleep -Milliseconds 500; $p.Refresh()
  if ($p.MainWindowHandle -ne [IntPtr]::Zero) { $handle = $p.MainWindowHandle; break }
}
if ($handle -eq [IntPtr]::Zero) { Log 'NO_WINDOW'; exit 3 }
function AssertWin {
  [Win32Gui3]::ShowWindow($handle, 9) | Out-Null
  [Win32Gui3]::SetWindowPos($handle, [IntPtr](-1), 80, 60, 1280, 860, 0x0040) | Out-Null
  [Win32Gui3]::BringWindowToTop($handle) | Out-Null
  [Win32Gui3]::SetForegroundWindow($handle) | Out-Null
  Start-Sleep -Milliseconds 500
}
function Shot($name) {
  AssertWin
  $r = New-Object Win32Gui3+RECT
  [Win32Gui3]::GetWindowRect($handle, [ref]$r) | Out-Null
  $w = $r.Right - $r.Left; $h = $r.Bottom - $r.Top
  $path = Join-Path $outDir $name
  $bmp = New-Object System.Drawing.Bitmap($w, $h)
  $gfx = [System.Drawing.Graphics]::FromImage($bmp)
  $gfx.CopyFromScreen($r.Left, $r.Top, 0, 0, $bmp.Size)
  $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
  $gfx.Dispose(); $bmp.Dispose()
  $i = Get-Item $path
  Log ("shot " + $name + " size " + $i.Length + " sha256 " + (Get-FileHash $path -Algorithm SHA256).Hash.ToLower() + " at " + (Get-Date -Format o))
}
function Elements {
  $root = [System.Windows.Automation.AutomationElement]::FromHandle($handle)
  return $root.FindAll([System.Windows.Automation.TreeScope]::Descendants, [System.Windows.Automation.Condition]::TrueCondition)
}
function FindByName($substr) {
  foreach ($el in (Elements)) {
    if ($el.Current.Name -and $el.Current.Name -like ("*" + $substr + "*") -and -not $el.Current.IsOffscreen) { return $el }
  }
  return $null
}
function InvokeByName($substr) {
  $el = $null
  for ($try = 0; $try -lt 10; $try++) {
    AssertWin
    $el = FindByName $substr
    if ($null -ne $el) { break }
    Start-Sleep -Seconds 1
  }
  if ($null -eq $el) { Log ("invoke_not_found [" + $substr + "]"); return $false }
  try {
    $el.GetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern).Invoke()
    Log ("invoked [" + $substr + "] matched [" + $el.Current.Name + "] at " + (Get-Date -Format o))
    return $true
  } catch { Log ("invoke_error [" + $substr + "] " + $_.Exception.Message); return $false }
}
Start-Sleep -Seconds 2
AssertWin
$p.Refresh()
Log ("window pid " + $p.Id + " session " + $p.SessionId + " title [" + $p.MainWindowTitle + "]")
# force EN (language persists across runs)
[Win32Gui3]::SetCursorPos(1127, 125) | Out-Null
[Win32Gui3]::mouse_event(0x0002,0,0,0,[IntPtr]::Zero)
[Win32Gui3]::mouse_event(0x0004,0,0,0,[IntPtr]::Zero)
Log 'clicked_EN'
Start-Sleep -Seconds 2
InvokeByName 'Card Validator' | Out-Null
Start-Sleep -Seconds 2
Shot '14-validator-before.png'
InvokeByName 'Choose image file' | Out-Null
Start-Sleep -Seconds 2
Shot '15-file-dialog.png'
$imgPath = 'C:\Users\soeadeboee\Projects\web3\2026-12-23\glancara\05-app\proof-gui-app\gui-app.png'
$setOk = $false
try {
  foreach ($el in (Elements)) {
    if ($el.Current.ControlType.ProgrammaticName -eq 'ControlType.Edit' -and $el.Current.Name -like '*File name*') {
      $el.SetFocus()
      $vp = $el.GetCurrentPattern([System.Windows.Automation.ValuePattern]::Pattern)
      $vp.SetValue($imgPath)
      Log ("filename_set_via_uia value [" + $vp.Current.Value + "]")
      $setOk = $true
      break
    }
  }
} catch { Log ("filename_uia_error " + $_.Exception.Message) }
if (-not $setOk) {
  # click filename field (dialog rel approx 475,505; window at 80,60)
  [Win32Gui3]::SetCursorPos(555, 565) | Out-Null
  [Win32Gui3]::mouse_event(0x0002,0,0,0,[IntPtr]::Zero)
  [Win32Gui3]::mouse_event(0x0004,0,0,0,[IntPtr]::Zero)
  Start-Sleep -Milliseconds 500
  [System.Windows.Forms.SendKeys]::SendWait($imgPath)
  Log 'filename_typed_via_click_sendkeys'
}
Start-Sleep -Milliseconds 800
[System.Windows.Forms.SendKeys]::SendWait('{ENTER}')
Log 'filename_enter_sent'
Start-Sleep -Seconds 2
Shot '16-file-dialog-filled.png'
[Win32Gui3]::SetCursorPos(879, 597) | Out-Null
[Win32Gui3]::mouse_event(0x0002,0,0,0,[IntPtr]::Zero)
[Win32Gui3]::mouse_event(0x0004,0,0,0,[IntPtr]::Zero)
Log 'open_coord_click 879,597'
Start-Sleep -Seconds 2
# fallback: click exact Open button by UIA rect if dialog still present
try {
  foreach ($el in (Elements)) {
    if ($el.Current.ControlType.ProgrammaticName -eq 'ControlType.Button' -and $el.Current.Name -eq 'Open') {
      $br = $el.Current.BoundingRectangle
      $cx = [int]($br.X + $br.Width/2); $cy = [int]($br.Y + $br.Height/2)
      Log ("open_button_click " + $cx + "," + $cy)
      [Win32Gui3]::SetCursorPos($cx, $cy) | Out-Null
      [Win32Gui3]::mouse_event(0x0002,0,0,0,[IntPtr]::Zero)
      [Win32Gui3]::mouse_event(0x0004,0,0,0,[IntPtr]::Zero)
      break
    }
  }
} catch { Log ("open_click_error " + $_.Exception.Message) }
Start-Sleep -Seconds 3
Shot '17-validator-loaded.png'
InvokeByName 'Run intake checks' | Out-Null
Start-Sleep -Seconds 3
Shot '18-validator-result.png'
try {
  foreach ($el in (Elements)) {
    $n = $el.Current.Name
    if ($n -and ($n -like '*INTAKE*' -or $n -like '*sha256*' -or $n -like '*SHA-256*' -or $n -like '*checks*')) {
      Log ("result_el [" + $el.Current.ControlType.ProgrammaticName + "] [" + $n + "]")
    }
  }
} catch { Log ("result_dump_error " + $_.Exception.Message) }
[Win32Gui3]::SetWindowPos($handle, [IntPtr](-2), 0, 0, 0, 0, 0x0043) | Out-Null
$closed = $p.CloseMainWindow()
Log ("closeMainWindow " + $closed)
$exited = $p.WaitForExit(10000)
Log ("wait_exit_10s " + $exited)
if (-not $exited) { Stop-Process -Id $p.Id -Force -ErrorAction SilentlyContinue; Log 'forced_stop' }
else { Log ("exit_code " + $p.ExitCode) }
Start-Sleep -Seconds 2
$left = @(Get-Process -Name 'glancara-desktop' -ErrorAction SilentlyContinue)
Log ("leftover " + $left.Count)
Log ("done " + (Get-Date -Format o))
