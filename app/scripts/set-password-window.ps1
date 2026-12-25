# A small window for choosing the clinic password. Exit code 0 means it was saved.
Add-Type -AssemblyName System.Windows.Forms, System.Drawing
[System.Windows.Forms.Application]::EnableVisualStyles()

$form = New-Object System.Windows.Forms.Form
$form.Text = 'Clinic password'
$form.Font = New-Object System.Drawing.Font('Segoe UI', 12)
$form.ClientSize = New-Object System.Drawing.Size(440, 290)
$form.StartPosition = 'CenterScreen'
$form.FormBorderStyle = 'FixedDialog'
$form.MaximizeBox = $false
$form.TopMost = $true

function Add-Field($text, $top) {
  $label = New-Object System.Windows.Forms.Label
  $label.Text = $text; $label.AutoSize = $true
  $label.Location = New-Object System.Drawing.Point(20, $top)
  $box = New-Object System.Windows.Forms.TextBox
  $box.UseSystemPasswordChar = $true; $box.MaxLength = 200; $box.Width = 400
  $box.Location = New-Object System.Drawing.Point(20, ($top + 28))
  $form.Controls.Add($label); $form.Controls.Add($box)
  return $box
}
$first = Add-Field 'New password (at least 10 characters)' 16
$second = Add-Field 'Type it again' 90

$message = New-Object System.Windows.Forms.Label
$message.Location = New-Object System.Drawing.Point(20, 164)
$message.Size = New-Object System.Drawing.Size(400, 52)
$message.ForeColor = 'Firebrick'
$form.Controls.Add($message)

$save = New-Object System.Windows.Forms.Button
$save.Text = 'Save password'
$save.Size = New-Object System.Drawing.Size(180, 44)
$save.Location = New-Object System.Drawing.Point(20, 226)
$form.Controls.Add($save)
$form.AcceptButton = $save

$save.Add_Click({
  if ($first.Text.Length -lt 10) { $message.Text = 'Too short. Use at least 10 characters.'; $first.Focus(); return }
  if ($first.Text -cne $second.Text) { $message.Text = 'The two do not match. Type the second one again.'; $second.Clear(); $second.Focus(); return }
  $start = New-Object System.Diagnostics.ProcessStartInfo 'node', ('"{0}" --stdin' -f (Join-Path $PSScriptRoot 'set-password.mjs'))
  $start.UseShellExecute = $false; $start.CreateNoWindow = $true; $start.RedirectStandardInput = $true
  $node = [System.Diagnostics.Process]::Start($start)
  $bytes = [System.Text.Encoding]::UTF8.GetBytes($first.Text)
  $node.StandardInput.BaseStream.Write($bytes, 0, $bytes.Length)
  $node.StandardInput.Close()
  $node.WaitForExit()
  if ($node.ExitCode -ne 0) { $message.Text = 'Could not save the password. Nothing was changed.'; return }
  $form.DialogResult = 'OK'
})
$form.Add_Shown({ $form.Activate(); $first.Focus() })

if ($form.ShowDialog() -eq 'OK') { 'Password saved.'; exit 0 }
'Closed without saving.'; exit 1
