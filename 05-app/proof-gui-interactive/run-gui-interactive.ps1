$ErrorActionPreference = 'Continue'
$exe = 'C:\Users\soeadeboee\Projects\web3\2026-12-23\glancara\05-app\src-tauri\target\release\glancara-desktop.exe'
$outDir = 'C:\Users\soeadeboee\Projects\web3\2026-12-23\glancara\05-app\proof-gui-interactive'
New-Item -ItemType Directory -Force -Path $outDir | Out-Null
$log = Join-Path $outDir 'gui-interactive-log.txt'
if (Test-Path $log) { Remove-Item $log -Force }
function Log($m) { Add-Content -Path $log -Value $m -Encoding UTF8 }
Log ("start " + (Get-Date -Format o))
$pre = @(Get-Process -Name 'glancara-desktop' -ErrorAction SilentlyContinue)
Log ("pre_existing_glancara_processes " + $pre.Count)
if ($pre.Count -gt 0) { Log 'ABORT pre-existing'; exit 2 }

Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName UIAutomationClient
Add-Type -AssemblyName UIAutomationTypes
Add-Type @"
using System;
using System.Runtime.InteropServices;
public class Win32Gui2 {
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int n);
  [DllImport("user32.dll")] public static extern bool BringWindowToTop(IntPtr h);
  [DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr h, IntPtr after, int x, int y, int cx, int cy, uint flags);
  public struct RECT { public int Left; public int Top; public int Right; public int Bottom; }
}
"@

$p = Start-Process -FilePath $exe -PassThru
Log ("launched pid " + $p.Id + " at " + (Get-Date -Format o))
$handle = [IntPtr]::Zero
$deadline = (Get-Date).AddSeconds(40)
while ((Get-Date) -lt $deadline) {
  Start-Sleep -Milliseconds 500; $p.Refresh()
  if ($p.HasExited) { Log ("exited_early " + $p.ExitCode); break }
  if ($p.MainWindowHandle -ne [IntPtr]::Zero) { $handle = $p.MainWindowHandle; break }
}
if ($handle -eq [IntPtr]::Zero) { Log 'NO_WINDOW'; exit 3 }

function AssertWin {
  [Win32Gui2]::ShowWindow($handle, 9) | Out-Null
  [Win32Gui2]::SetWindowPos($handle, [IntPtr](-1), 80, 60, 1280, 860, 0x0040) | Out-Null
  [Win32Gui2]::BringWindowToTop($handle) | Out-Null
  [Win32Gui2]::SetForegroundWindow($handle) | Out-Null
  Start-Sleep -Milliseconds 500
}
function Shot($name) {
  AssertWin
  $r = New-Object Win32Gui2+RECT
  [Win32Gui2]::GetWindowRect($handle, [ref]$r) | Out-Null
  $w = $r.Right - $r.Left; $h = $r.Bottom - $r.Top
  $path = Join-Path $outDir $name
  if ($w -gt 800 -and $r.Left -gt -1000) {
    $bmp = New-Object System.Drawing.Bitmap($w, $h)
    $gfx = [System.Drawing.Graphics]::FromImage($bmp)
    $gfx.CopyFromScreen($r.Left, $r.Top, 0, 0, $bmp.Size)
    $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
    $gfx.Dispose(); $bmp.Dispose()
    $i = Get-Item $path
    Log ("shot " + $name + " size " + $i.Length + " " + $w + "x" + $h + " sha256 " + (Get-FileHash $path -Algorithm SHA256).Hash.ToLower() + " at " + (Get-Date -Format o))
  } else { Log ("shot_bad_rect " + $name + " " + $r.Left + "," + $r.Top + " " + $w + "x" + $h) }
}
function Elements {
  $root = [System.Windows.Automation.AutomationElement]::FromHandle($handle)
  return $root.FindAll([System.Windows.Automation.TreeScope]::Descendants, [System.Windows.Automation.Condition]::TrueCondition)
}
function Dump($stage) {
  try {
    $els = Elements
    Log ("dump " + $stage + " count " + $els.Count)
    foreach ($el in $els) {
      $n = $el.Current.Name; $ct = $el.Current.ControlType.ProgrammaticName
      if ($n -and $n.Length -gt 0) {
        $br = $el.Current.BoundingRectangle
        Log ("  el [" + $ct + "] [" + $n + "] rect " + [int]$br.X + "," + [int]$br.Y + " " + [int]$br.Width + "x" + [int]$br.Height + " offscreen " + $el.Current.IsOffscreen)
      }
    }
  } catch { Log ("dump_error " + $stage + " " + $_.Exception.Message) }
}
function FindByName($substr) {
  $els = Elements
  foreach ($el in $els) {
    if ($el.Current.Name -and $el.Current.Name -like ("*" + $substr + "*") -and -not $el.Current.IsOffscreen) { return $el }
  }
  return $null
}
function InvokeByName($substr) {
  AssertWin
  $el = FindByName $substr
  if ($null -eq $el) { Log ("invoke_not_found [" + $substr + "]"); return $false }
  try {
    $pat = $el.GetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern)
    $pat.Invoke()
    Log ("invoked [" + $substr + "] matched [" + $el.Current.Name + "] at " + (Get-Date -Format o))
    return $true
  } catch { Log ("invoke_error [" + $substr + "] " + $_.Exception.Message); return $false }
}
function ToggleByName($substr) {
  AssertWin
  $el = FindByName $substr
  if ($null -eq $el) { Log ("toggle_not_found [" + $substr + "]"); return $false }
  try {
    $pat = $el.GetCurrentPattern([System.Windows.Automation.TogglePattern]::Pattern)
    Log ("toggle_before [" + $el.Current.Name + "] state " + $pat.Current.ToggleState)
    $pat.Toggle()
    Log ("toggle_after state " + $pat.Current.ToggleState)
    return $true
  } catch { Log ("toggle_error [" + $substr + "] " + $_.Exception.Message); return $false }
}

Start-Sleep -Seconds 2
AssertWin
$p.Refresh()
Log ("window pid " + $p.Id + " session " + $p.SessionId + " title [" + $p.MainWindowTitle + "]")
Shot '01-before.png'
Dump 'before'

ToggleByName 'Fullscreen during look' | Out-Null
Start-Sleep -Milliseconds 600
InvokeByName 'Start 5.0s look' | Out-Null
Start-Sleep -Seconds 2
Shot '02-ready.png'
Dump 'ready'
InvokeByName 'Look now' | Out-Null
Start-Sleep -Milliseconds 1800
Shot '03-during-look.png'
Start-Sleep -Seconds 5
Shot '04-recall-form.png'
Dump 'recall'

# Fill first three visible Edit controls in tree order
try {
  $edits = @()
  foreach ($el in (Elements)) {
    if ($el.Current.ControlType.ProgrammaticName -eq 'ControlType.Edit' -and -not $el.Current.IsOffscreen) { $edits += $el }
  }
  Log ("recall_edits_visible " + $edits.Count)
  $answers = @('A cherry drink or fruit product called PLUCK', 'People who like cherries and sweet drinks', 'The red cherries and the word PLUCK')
  for ($i = 0; $i -lt [Math]::Min(3, $edits.Count); $i++) {
    $vp = $edits[$i].GetCurrentPattern([System.Windows.Automation.ValuePattern]::Pattern)
    $vp.SetValue($answers[$i])
    Log ("recall_filled " + $i + " name [" + $edits[$i].Current.Name + "] value [" + $answers[$i] + "]")
  }
} catch { Log ("recall_fill_error " + $_.Exception.Message) }
Start-Sleep -Milliseconds 600
Shot '05-recall-filled.png'
InvokeByName 'Score recall' | Out-Null
Start-Sleep -Seconds 2
Shot '06-verdict.png'
Dump 'verdict'

InvokeByName 'Card Validator' | Out-Null
Start-Sleep -Seconds 2
Shot '07-validator.png'
Dump 'validator'
InvokeByName 'Choose image file' | Out-Null
Start-Sleep -Seconds 2
Shot '08-file-dialog.png'
$imgPath = 'C:\Users\soeadeboee\Projects\web3\2026-12-23\glancara\05-app\proof-gui-app\gui-app.png'
[System.Windows.Forms.SendKeys]::SendWait($imgPath)
Start-Sleep -Milliseconds 600
[System.Windows.Forms.SendKeys]::SendWait('{ENTER}')
Log ("file_dialog_typed " + $imgPath)
Start-Sleep -Seconds 3
Shot '09-validator-loaded.png'
Dump 'validator-loaded'
InvokeByName 'Run intake checks' | Out-Null
Start-Sleep -Seconds 3
Shot '10-validator-result.png'
Dump 'validator-result'

InvokeByName 'Receipt Verifier' | Out-Null
Start-Sleep -Seconds 2
Shot '11-verifier.png'
Dump 'verifier'
InvokeByName 'Load valid sample register' | Out-Null
Start-Sleep -Seconds 3
Shot '12-verifier-valid.png'
Dump 'verifier-valid'
InvokeByName 'Load tampered sample' | Out-Null
Start-Sleep -Seconds 3
Shot '13-verifier-tampered.png'
Dump 'verifier-tampered'

[Win32Gui2]::SetWindowPos($handle, [IntPtr](-2), 0, 0, 0, 0, 0x0043) | Out-Null
$closed = $p.CloseMainWindow()
Log ("closeMainWindow " + $closed)
$exited = $p.WaitForExit(10000)
Log ("wait_exit_10s " + $exited)
if (-not $exited) { Stop-Process -Id $p.Id -Force -ErrorAction SilentlyContinue; Log 'forced_stop' }
else { Log ("exit_code " + $p.ExitCode) }
Start-Sleep -Seconds 2
$left = @(Get-Process -Name 'glancara-desktop' -ErrorAction SilentlyContinue)
Log ("leftover_glancara_processes " + $left.Count)
Log ("done " + (Get-Date -Format o))
