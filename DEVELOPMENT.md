# 测试与打包

在源码根目录按 README.md 安装后，进入 `lyric-mv`。

```powershell
npm.cmd test
.\.venv\Scripts\python.exe -B -m unittest discover -s tools -p "test_*.py"
node tests/integration.mjs --4k
node tests/production.mjs
```

前两项覆盖程序逻辑、歌词、预览、分析与检查器。后两项还会启动本地浏览器和编码器，使用合成输入测试导入、渲染、混合素材、续渲、审片状态及返修。渲染测试的 4K 片段仅作技术探针。

动作测试随 `npm.cmd test` 执行。要验证实际三维导出，请在独立工程内按[动作与特效实操](lyric-mv/docs/MOTION.md)完成 `Leaf` 的烘焙，加入 `Turn` 镜头与接触检查，执行 `motion --verify`，再渲染前 1.4 秒。检查动作回读结果和镜头实片，测试工程及烘焙产物保留在本地。

## 分开维护代码与素材

新装只克隆代码分支，使用 `git clone --branch main --single-branch https://github.com/hlpk270914/lyric-mv.git`。素材取用、授权和清理见[云端素材](lyric-mv/docs/CLOUD.md)。用独立目录试装，避免把创作工程和插件缓存放在一起。

提交前检查 `git status --short`、`git ls-files .agents/skills/lyric-mv` 和 `git diff --cached --name-only`。技能的说明、面板、入口以及 `lib/runtime.json` 必须随本次改动提交。仅选取已审查的文件。临时素材、索引和预览、试装环境、工作日志与插件 ZIP 不进入代码分支。打包本身不上传素材或创建 Release。

## 复跑云端、特效和画质检查

在制作目录运行下列测试。cloud-integration 使用内存远端和真实编码、混音与清理。cinema-web 在 WebGL2 上实际编译 Shader 并检查三种图层的变化、保护区与跳转。legacy-project 需要已有的教学工程，对其副本进行预览、快照、恢复、暂停、续渲与导出测试。

```powershell
node tests/cloud-integration.mjs
node tests/cinema-web.mjs
node tests/legacy-project.mjs tide
node tools/cloud-showcase.mjs local A proofLocal ../proof-local
node tools/cloud-showcase.mjs film A proofA ../proof-a 1.0.0
node tools/cloud-showcase.mjs film B proofB ../proof-b 1.0.1
node mv.mjs fx-compare proofA --start 7.8 --seconds 3.5 --height 720
```

这些验收命令需要全新的工程名和输出目录。local 先注入局部低帧缺陷，生成标明故障的短片、修复版和关闭特效版。人工复看后用 resolve 登记。film 从真实素材分支选择参数与依赖。预览和渲染不会自动删任务缓存。核验交付时自动回收，放弃试验可按[清理说明](lyric-mv/docs/CLOUD.md)处理。

验收基于两段 12 秒、720p30 的原创机械鹭镜头。第 3 秒触水，第 6 秒匹配硬切，第 8.5 秒点灯。复核 S01 第 2 至 3 秒局部采样时，四个变化最大的帧占该时窗全部高差像素计数的比例由 80.56% 降至 16.75%。0.50 至 1.25 秒的刻意凝视没有同类跳变。规则仅适用于该测试裁区。文件与帧分析在 tools/cloud-showcase.mjs。核对数值时使用保存的 before-motion.json 与 after-motion.json，硬件、编码器和字体可影响结果。

维护者可使用 `node tools/cloud-showcase.mjs stage ../new-stage` 生成最小素材样例。不会主动上传。只有在有实物、预览、复核记录和有效授权时，才可用 `node tools/cloud-review.mjs 复核.json` 检查状态变更。输入为含 key、sha256（本体）、status（verified 或 deprecated）、evidence 的 JSON 对象数组。显式附加 `--publish` 才提交目录，已锁作品保持旧提交。该工具不会自动判定审美质量。

## 构建独立插件

在源码根目录新建一次性打包环境。下列命令会检查锁定的教学文件和元数据，生成 ZIP 及内部校验清单。

```powershell
py -3.12 -m venv .pack
.\.pack\Scripts\python.exe -m pip install jsonschema==4.26.0 PyYAML==6.0.4
.\.pack\Scripts\python.exe -X utf8 -B lyric-mv/tools/package.py
.\.pack\Scripts\python.exe -X utf8 -B lyric-mv/tools/package.py --verify Lyric-MV-2.2.0-plugin.zip
Get-FileHash -Algorithm SHA256 -LiteralPath .\Lyric-MV-2.2.0-plugin.zip
```

打包时读取 [Agent Plugins 1.0.0 的 JSON Schema](https://agent-plugins.org/schemas/1.0.0/plugin.schema.json)，并核对脚本内的 SHA-256。已有同一版本原件时，可以将环境变量 `MV_SCHEMA` 指向原文件。只在维护者打包时需要此步骤。

- 运行组件在 `lyric-mv/lib/runtime.json` 中登记，示例文件按 `lyric-mv/packaging/tutorials.json` 核对。打包器直接从已审核的 examples 目录读入教学示例，避免扫描创作工作区。修改教程时，复核分发许可与内容后更新教程清单及打包脚本的 TUTORIALS_HASH。新增云端模块须登记在运行清单内，检查代码入口、交付包与插件都能读取它。
- 插件入口、技能元数据与制作程序必须使用一致的版本。测试后检查实际提交的文件清单，排除项目、用户原曲、私有插画、渲染结果、凭据和依赖目录。
- 若另有发布附件，将哈希与对应版本的 SHA256SUMS.txt 对照。校验值能帮助发现文件变化，不能替代来源认证。

## 在空目录复验公开包

在源码根目录执行。使用从未使用过的目录名。校验器逐项比较 ZIP、运行清单、教学文件与源文件，再解压到新目录。安装后核查部署清单，试跑浏览器预览检查与带声样片。判读样片与审片通过是两步独立操作。

```powershell
$trial = New-Item -ItemType Directory -Path (Join-Path $env:TEMP ('lyric-' + [guid]::NewGuid()))
$plugin = Join-Path $trial.FullName '插件'
$work = (New-Item -ItemType Directory -Path (Join-Path $trial.FullName '测试工作区')).FullName
.\.pack\Scripts\python.exe -X utf8 -B lyric-mv/tools/package.py --verify Lyric-MV-2.2.0-plugin.zip --extract $plugin
$entry = Join-Path $plugin 'skills/lyric-mv/scripts/start.mjs'
node $entry --workspace $work install
$suite = Join-Path $work 'lyric-mv'
node (Join-Path $suite 'tools/verify.mjs') $suite
node $entry --workspace $work examples
node $entry --workspace $work check press
node $entry --workspace $work sample press --start 1 --seconds 2 --height 360
node $entry --workspace $work catalog --query 视线
```

最后的检索需要连接 GitHub。目录检索只读取轻量元数据。样片使用内置合成音频，未选云端素材时可在依赖已安装后脱机制作。检查试装结果后只回收本次创建的临时目录。
