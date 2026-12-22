# Lyric MV 2.2.0 · 每首歌独立制作

用一首歌、一个创作意图和可选参考，创作原创音乐影像。AI 负责听歌、理解文字、判断美术路线、生成或接入素材、分镜、编排动作、审看实片和返修。本地程序负责可测量的工作，包括音乐分析、资产派生、实时预览、渲染、混音、检查、回滚和交付。单独运行命令会得到制作依据或工作版，艺术方向和审片结论需要具体创作与观察。

## 云端素材与特效

在分镜阶段从[中文素材目录](https://github.com/hlpk270914/lyric-mv/tree/assets)选用已授权的组件，也可全部原创。只下载选中版本，交付后清理临时载荷，工程保留可复做的锁。试拍前写清最值得投入的镜头，审片时用 `fx-compare` 看同段开关效果。详见[检索、入库、恢复与清理](docs/CLOUD.md)。

## 在 Codex 里开始

项目安装的技能名为 `$lyric-mv`。将下面的话和音频、可选歌词或自己的参考图一起提交。提到的文件应真实存在，私密原件留在本机。

> 请用 $lyric-mv 为附件歌曲做一支原创 MV。曲子讲的是两人分别后各自带走的声音。你决定叙事、美术和动画方式。优先检查人物是否好看、跨镜是否像同一个人，再实际看带声样片。发现问题请主动修复和复看，交付成片与工程。

也可以只要求一个环节，如「复看起飞段是否生硬」或「保留人物造型，重写第一段歌词的镜头」。技能位于插件中时，先在可访问本机文件和命令行的桌面环境调用 Lyric MV。插件脚本会定位或在所选项目中部署 `lyric-mv`，安装后的项目与插件缓存相互独立。只读聊天环境可以参与策划，不能直接在电脑上渲染。

## 安装与验证

验证平台为 Windows x64。建议 Node.js 24 与 npm、Python 3.12 x64、启用 WebGL2 的 Chrome 或 Edge。代码按 Node 20.9 及以上编写。依赖锁定在 `package-lock.json` 和 `requirements.txt`，包括本地 FFmpeg、Playwright Core、Three.js、sharp、Inter、NumPy、SciPy、SoundFile。需要图像生成、视频生成或视频理解时，使用宿主当前具备且已获授权的能力。插件不内置在线模型、密钥或付费额度。

在 `lyric-mv` 文件夹打开 PowerShell。已部署项目可直接运行 `node mv.mjs doctor`。首次安装需联网下载依赖，npm 安装过程还会下载 FFmpeg。在代理或受限网络下检查下载地址和访问权限。执行脚本前核实来源。安装器只在本目录维护 npm 依赖与 `.venv`，不改系统设置。

```powershell
.\setup.cmd
node mv.mjs doctor
node mv.mjs examples
node studio.mjs --list
node mv.mjs check press
```

`setup.cmd` 检查版本、模块、浏览器、GPU、4K 编码探针和磁盘余量。缺少或不匹配的 npm 包将通过 `npm ci` 依据锁文件重装。它不会安装系统 Node、Python 或浏览器。安装完可双击 `启动制作.cmd`。预览服务只监听本机回环地址，Ctrl+C 关闭。实时预览受机器负载影响，文件审看用导出的 MP4。

## 三个可运行的教学工程

| 工程 | 适合观察 | 限制 |
|---|---|---|
| `moon` 借一盏月光 | 机械飞蛾、齿轮、景深、五张眼神原画、分层光影、原创音乐和音效 | 16 秒无人声的有限动画。人物仅演到眼神，不代表全身表演 |
| `tide` 潮汐邮局 | 邮戳、纸飞机、海岸和灯塔的连续构图 | 纯程序场景，无人物立绘 |
| `press` 回声印刷所 | 动态字形、节奏变速和关键词 | 定时演示文字，无真人演唱 |

完整插件通过 `examples` 在空项目名下建立教学工程，已有目录不会被覆盖。本机已有工程可直接打开。单部作品的精简交付目录只带这一部作品的素材。两套节奏草案只用于定位。新歌应按内容重新设计，风格不受这三个案例限制。

## 从立项到成片

```powershell
node mv.mjs new 初雪 --audio "歌曲.wav" --lyrics "歌词.lrc" --fps 30 --title "初雪"
node mv.mjs plan 初雪
node mv.mjs preview 初雪
node mv.mjs checkpoint 初雪 --label storyboard
```

1. 新建时将音频与歌词复制到 `projects/初雪/in/`。纯音乐省略 `--lyrics`。关键词、中文和双语 SRT、普通 LRC、逐字 LRC、UTF-8 待标文本都可以使用。默认 60 帧，可选 24、25、30、48、50、60。初始化 `--style tide` 或 `--style press` 仅影响草案。重名不会覆盖。
2. `plan` 产生 `production-plan.json`。核对起音、段落、局部速度、留白和歌词。将本曲视点、造型、用光、声音、参考观察和素材需求写入 `direction.json`，可从 `direction.draft.json` 开始。编辑 `project.json` 的 `brief`、`cast`、`shots` 和 `mix`。`build` 重建索引并保留已写分镜。不要直接改生成的 `storyboard.json`。
3. 需要生成或加工素材时看 [制作配方](docs/RECIPES.md)。每个镜头都要有可见的动作、真实时间和叙事理由。人物要经过设定、姿势、同景别对照和实际播放。详细要求见 [美术与审片](ART.md)。
4. 预览支持空格、左右箭头、逗号与句号逐帧、拖动波形、C 隐藏字幕、F 全屏。待标词在起唱时按 Enter，可撤销，导出后放进 `in/`，更新 `lyrics` 路径。混合输入只下载补标行，需要先合并原有时间轴。LRC 的 offset 标签使用毫秒，项目 offset 使用秒，正值都向后移。保存后重新启动预览。

```powershell
node mv.mjs build 初雪
node mv.mjs check 初雪
node mv.mjs board 初雪
node mv.mjs sample 初雪 --start 0 --seconds 16 --height 1080
node mv.mjs play 初雪 --kind sample
node mv.mjs render 初雪 --height 2160 --chunk 12
node mv.mjs play 初雪 --kind render
node mv.mjs review 初雪
node mv.mjs status 初雪
```

- `check` 以真实浏览器检查资源与各镜关键时点。`board` 在 `out/board-*/index.html` 按镜展示首、主、末帧、1080p 无字幕图及人物对照。`sample` 默认挑 16 秒高能量段，最好主动选最难的表演和过渡。使用 MP4 检查真实运动。
- 画幅 16∶9。导出高度可选 360、540、720、1080、1440、2160，默认样片 720、全片 1080。优先考虑 4K 和实际播放设备。输出 Rec.709 H.264、AAC 48 kHz。自动试编码 NVENC，启动探针失败时用 x264。显卡编码中断可用 `--cpu` 重试，浏览器绘制仍需要 WebGL2。增加像素不能补回低分辨率源图缺失的细节。
- `play` 用本机浏览器静音原速播放并登记传输数据。再打开实际文件完整观看和听检，由有视频能力的 AI 读取视听内容或由审片者提供看片记录。只运行命令不构成内容验收。`review` 生成待审表，按 [审片规范](ART.md) 填写。`status` 说明缺项。`release` 核验后创建 `out/master-*.mp4` 和对应凭据。`deliver` 可直接校验并整理工程与视频，需要位于工作流之外、父级已存在的新文件夹。只写本地，无自动发布。云素材工程默认只交付锁，明确需要离线编辑时添加 `--offline`。

```powershell
node mv.mjs release 初雪
node mv.mjs deliver 初雪 --to "..\初雪交付"
node tools/verify.mjs "..\初雪交付"
```

## 选动作技法，给特效定时

先对已有工程运行第一条，阅读 `projects/初雪/motion-plan.json`。这一步只生成建议，原分镜仍保存在 `project.json`。

```powershell
node mv.mjs motion 初雪
node mv.mjs motion 初雪 --probe
node mv.mjs motion 初雪 --install
node mv.mjs motion 初雪 --verify
```

后三条按需使用。`--probe` 查找本机 Blender，`--install` 将二维关节、三维角色和特效模块放入本曲的 `scenes`，接入镜头后用 `--verify` 复核已引用的骨骼动画。给接触、重拍和收尾留出各自的时间，分别检查无特效、带特效和无字幕画面。

[动作与特效实操](docs/MOTION.md)提供完整的测试配方、烘焙命令、镜头参数和检查方法。只做二维或播放现成 GLB 可以跳过 Blender。

## 返修和续做

- `issue` 记录时间、镜头、组件和现象，可附 `--evidence out/具体目录/qa.json`。先改源文件，再重新生成分镜、问题时段和全片。`resolve` 需要输入确实变更及覆盖问题时间的影片。复看后填写修复和复核记录，再完成本版放映及审片。示例命令中的描述需换成实际观察。
- 长片自动分段。`--stop-after 2` 在新完成两块后暂停，去掉该选项并保持分辨率、帧段、编码和源文件一致即可续做。`--keep-parts` 可保留已验证分块，默认通过后清理。`progress` 可在另一个窗口查看。已开始的任务中断后先看进度和日志。
- `checkpoint` 为本曲创作源文件存一次内容寻址快照。`restore` 按输出的 20 位编号还原到新工程，原件留存。恢复后重新生成输出和审片记录。快照不备份整个工具链，升级前可另外保存插件包和依赖锁。

```powershell
node mv.mjs progress 初雪
node mv.mjs issue 初雪 --shot S001 --at 1.2 --unit "gaze" --problem "视线落在道具后面"
node mv.mjs resolve 初雪 --ticket R001 --fix "重画注视姿势" --notes "核对 1.2 秒前后两侧眼位均落在道具"
node mv.mjs restore 初雪 --ref 快照编号 --as 初雪回退版
```

## 运行边界与来源

- 技能输出质量取决于所给歌曲、源图清晰度、动作复杂度、可用模型、设备和返修次数。渲染前核实权利、隐私与预算。视频理解等联网能力可能传输文件，只使用可授权的输入。分发前检查每项素材、使用范围与文字中的个人信息。自定义 JS 在本机浏览器执行，只载入可信代码。
- [架构](docs/ARCHITECTURE.md)包含数据流、模块职责、检查规则和恢复范围。开发目录可运行 `npm.cmd test`、`.\.venv\Scripts\python.exe -B -m unittest discover -s tools -p "test_*.py"`、`node tests/integration.mjs --4k`、`node tests/production.mjs`。精简插件与作品包省去开发用例。
- `vendor` 下的后期、转场、工具和帧传输组件改编自 Nyankomint 的 [原工程](https://github.com/Nyankomintsu/world-execute-me-lyric-mv)，固定提交 `93ac63775ee58b33ff102167514f2603a48940cc`，保留 [MIT 许可](vendor/LICENSE)。上游 README 另列[原作视频](https://www.bilibili.com/video/BV186pc65E68)。外链需联网。此工作流未打包原曲、原词或上游角色剪影。
