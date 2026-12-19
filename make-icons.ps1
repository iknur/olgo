Add-Type -AssemblyName System.Drawing
function Make-Icon($size, $path) {
  $bmp = New-Object System.Drawing.Bitmap($size, $size)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = 'AntiAlias'
  $g.TextRenderingHint = 'AntiAliasGridFit'
  $bg = [System.Drawing.Color]::FromArgb(20, 83, 45)
  $fg = [System.Drawing.Color]::FromArgb(250, 250, 247)
  $g.Clear($bg)
  $fontSize = [Math]::Round($size * 0.47)
  $font = New-Object System.Drawing.Font("Georgia", $fontSize, [System.Drawing.FontStyle]::Bold)
  $brush = New-Object System.Drawing.SolidBrush($fg)
  $fmt = New-Object System.Drawing.StringFormat
  $fmt.Alignment = 'Center'
  $fmt.LineAlignment = 'Center'
  $rect = New-Object System.Drawing.RectangleF(0, 0, $size, $size)
  $g.DrawString([char]214, $font, $brush, $rect, $fmt)
  $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
}
Make-Icon 192 "F:\Projects\smodel\icon-192.png"
Make-Icon 512 "F:\Projects\smodel\icon-512.png"
Write-Output "ok"
