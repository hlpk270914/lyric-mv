param(
 [Parameter(Position=0)][string]$Command='build',
 [Parameter(Position=1)][string]$Workflow,
 [string[]]$Options=@()
)
$ErrorActionPreference='Stop'
$old=(Get-Location).Path
$privateKeys=@('TEMP','TMP','TMPDIR','PIP_CACHE_DIR','npm_config_cache','XDG_CACHE_HOME','MPLCONFIGDIR','BLENDER_USER_RESOURCES','NUMBA_CACHE_DIR','NODE_COMPILE_CACHE','CUDA_CACHE_PATH','TORCH_HOME','HF_HOME','XDG_CONFIG_HOME','PYTHONDONTWRITEBYTECODE','PYTHONUTF8','CUDA_CACHE_DISABLE','__GL_SHADER_DISK_CACHE','PYTHONNOUSERSITE','PYTHONPATH','PLAYWRIGHT_BROWSERS_PATH','ARENA','SUITE','NODE_DISABLE_COMPILE_CACHE','FFMPEG')
$prior=@{}
foreach($k in $privateKeys){$prior[$k]=[Environment]::GetEnvironmentVariable($k,'Process')}
if($Workflow){$Workflow=(Resolve-Path -LiteralPath $Workflow).Path}
try{
 . (Join-Path $PSScriptRoot 'env.ps1') -Workflow $Workflow
 & node --import "./studio/paths.mjs" (Join-Path $lib "mv.mjs") $Command arena @Options
 if($LASTEXITCODE -ne 0){throw "Lyric MV returned $LASTEXITCODE"}
}finally{
 Set-Location -LiteralPath $old
 foreach($k in $privateKeys){
   if($null -eq $prior[$k]){Remove-Item -LiteralPath "Env:$k" -ErrorAction SilentlyContinue}
   else{[Environment]::SetEnvironmentVariable($k,$prior[$k],'Process')}
 }
}