param([string]$Workflow)
$root=Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $root
$parent=Split-Path -Parent $root
if(!$Workflow){
  $Workflow=Join-Path $parent 'lyric-mv'
  if(!(Test-Path -LiteralPath (Join-Path $Workflow 'mv.mjs') -PathType Leaf)){
    $Workflow=Join-Path (Split-Path -Parent $parent) 'lyric-mv'
  }
}
if(!(Test-Path -LiteralPath (Join-Path $Workflow 'mv.mjs') -PathType Leaf)){
  throw 'Editing requires Lyric MV. Use -Workflow with the existing installation directory.'
}
$lib=(Resolve-Path -LiteralPath $Workflow).Path
$ff=Join-Path $lib 'node_modules\ffmpeg-static\ffmpeg.exe'
$py=Join-Path $lib '.venv\Scripts\python.exe'
$env:PYTHONDONTWRITEBYTECODE='1'
$env:PYTHONUTF8='1'
$env:CUDA_CACHE_DISABLE='1'
$env:__GL_SHADER_DISK_CACHE='0'
$env:PYTHONNOUSERSITE='1'
$env:PYTHONPATH="$root\studio\packages"
$env:PLAYWRIGHT_BROWSERS_PATH="$root\studio\cache\browsers"
$env:ARENA=$root
$env:SUITE=$lib
foreach($envKey in @('TEMP','TMP','TMPDIR','PIP_CACHE_DIR','npm_config_cache','XDG_CACHE_HOME','MPLCONFIGDIR','BLENDER_USER_RESOURCES','NUMBA_CACHE_DIR','NODE_COMPILE_CACHE','CUDA_CACHE_PATH','TORCH_HOME','HF_HOME','XDG_CONFIG_HOME')){
  $path=Join-Path $root "studio\cache\$envKey"
  $null=New-Item -ItemType Directory -Force -Path $path
  Set-Item -Path "Env:$envKey" -Value $path
}
$env:NODE_DISABLE_COMPILE_CACHE='1'
$env:FFMPEG=$ff