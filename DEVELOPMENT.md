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

## 构建独立插件

在源码根目录新建一次性打包环境。下列命令会检查锁定的教学文件和元数据，生成 ZIP 及内部校验清单。

```powershell
py -3.12 -m venv .pack
.\.pack\Scripts\python.exe -m pip install jsonschema==4.26.0 PyYAML==6.0.4
.\.pack\Scripts\python.exe -X utf8 -B lyric-mv/tools/package.py
.\.pack\Scripts\python.exe -X utf8 -B lyric-mv/tools/package.py --verify Lyric-MV-2.1.0-plugin.zip
Get-FileHash -Algorithm SHA256 -LiteralPath .\Lyric-MV-2.1.0-plugin.zip
```

打包时读取 [Agent Plugins 1.0.0 的 JSON Schema](https://agent-plugins.org/schemas/1.0.0/plugin.schema.json)，并核对脚本内的 SHA-256。已有同一版本原件时，可以将环境变量 `MV_SCHEMA` 指向原文件。只在维护者打包时需要此步骤。

- 运行组件在 `lyric-mv/lib/runtime.json` 中登记，示例文件按 `lyric-mv/packaging/tutorials.json` 核对。打包器直接从已审核的 examples 目录读入教学示例，避免扫描创作工作区。
- 插件入口、技能元数据与制作程序必须使用一致的版本。测试后检查实际提交的文件清单，排除项目、用户原曲、私有插画、渲染结果、凭据和依赖目录。
- 将下载附件的哈希与同一版本的 SHA256SUMS.txt 对照。校验值能帮助发现文件变化，不能替代来源认证。
