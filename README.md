# Lyric MV 2.2.0

**一套在本地制作原创音乐影像的工作流，包含 Codex 技能、制作程序与三个可运行的教学工程。**

从一首歌开始，可以先做故事和人物定妆，挑最难的十几秒试拍，再决定全曲的镜头和动作。制作过程会保留素材、镜头表、版本信息与审片记录，方便继续修改。

[中文素材目录](https://github.com/hlpk270914/lyric-mv/tree/assets) · [制作手册](lyric-mv/README.md) · [云端与特效](lyric-mv/docs/CLOUD.md) · [美术验收](lyric-mv/ART.md) · [变更记录](lyric-mv/docs/CHANGELOG.md) · [许可](lyric-mv/NOTICE.md)

![教学工程《借一盏月光》中的钟表匠眼神原画](lyric-mv/examples/moon/source/assets/iris-e7a8e662e9c80a93.png)

*《借一盏月光》的原画之一。示例使用 AI 辅助绘制的眼神差分、程序合成的音乐和三维机械飞蛾。*

## 2.2.0 云端素材与动画升级

每个镜头可以检索用途、实际效果和预览，选择固定版本，或从零设计。支持独立的特效类别、GPU 星流、光影互动、笔触叠染、开关对照与实际审片。工程仅记录轻量引用，交付核验后回收任务临时目录，旧片按提交恢复。默认的代码安装命令为

```powershell
git clone --branch main --single-branch --no-tags https://github.com/hlpk270914/lyric-mv.git
```

当前版本可按[打包说明](DEVELOPMENT.md)构建插件。历史 [2.1.0 发行附件](https://github.com/hlpk270914/lyric-mv/releases/tag/v2.1.0) 不含本次更新。

## 2.1.0 动作与事件特效

拍一段「她跑到窗前，指尖轻触玻璃」。跑步时要看清重心怎样从一只脚移向另一只脚，停下后还要留出发梢回落的时间。切到手部特写，手腕减速，指尖碰上玻璃的那一刻才出现光圈。

| 拍摄问题 | 工作流如何处理 |
| --- | --- |
| 哪些镜头需要建模？ | AI 根据分镜选用原画差分、二维关节、三维骨架或混合制作。`motion` 给出逐镜建议，保留已有分镜，最终选择要对照样片。 |
| 怎么检查动作？ | 可用 Blender 烘焙骨骼动画，导出 GLB 并在镜头里用原材质或三渲二。`motion --verify` 能回读关节、循环接缝和指定接触点的漂移。 |
| 特效怎样跟着表演走？ | 在触碰、落脚或转身时触发波纹、拖尾、碎裂、环绕或绽放。前后景分开画，可指定关节锚点和遮罩，给脸、手和歌词留出空间。 |

[动作与特效实操](lyric-mv/docs/MOTION.md)包含一个两节骨骼的测试镜头。只做二维或回放已烘焙的 GLB 无需 Blender。自制骨架和重新烘焙可另装 Blender 4.5 LTS。单张设定图无法确定背面和关节结构，完整角色仍需建模、绑定和试演。

**从 2.0.1 升级**　把新版解压到新目录，安装并验证后，将要继续制作的工程从旧版 `lyric-mv/projects/` 复制到新版的同名目录下，避免覆盖重名工程。保留原件，先检查素材路径和样片，再继续返修。

## 选一种安装方式

### 在 Codex 项目中使用

建议 Windows x64、Node.js 24（含 npm）、Python 3.12 x64、支持 WebGL2 的 Chrome 或 Edge。首次安装需联网下载依赖及 FFmpeg。请使用新的目录，保留隐藏的 `.agents` 文件夹。

1. 按上面的命令克隆代码分支。在同时包含 `.agents` 和 `lyric-mv` 的根目录打开 PowerShell。
2. 运行以下命令。安装器会在当前工程内安装依赖并检查桌面环境。

```powershell
node .agents/skills/lyric-mv/scripts/start.mjs locate
node .agents/skills/lyric-mv/scripts/start.mjs install
node .agents/skills/lyric-mv/scripts/start.mjs examples
node .agents/skills/lyric-mv/scripts/start.mjs check tide
node .agents/skills/lyric-mv/scripts/start.mjs motion tide
node .agents/skills/lyric-mv/scripts/start.mjs sample moon --start 9 --seconds 2 --height 540
```

3. 在 Codex 打开此根目录。提供自己的音频、可选的歌词与参考图。可从这段请求开始。

> 请用 $lyric-mv 给附件里的歌曲做一支原创 MV。先听全曲，再根据情绪和歌词选择画面语言。请逐镜选择原画、二维关节、三维骨架或混合制作。让特效跟着动作和节拍走，保护人物表情和歌词。请先选择最难的一段制作带声样片，审看并返修后再扩展全片，最后交付 MP4 和可编辑工程。

不使用技能时，进入 `lyric-mv` 文件夹，运行 `node mv.mjs doctor` 或双击 `启动制作.cmd`。更多命令见[制作手册](lyric-mv/README.md)。

### 使用独立插件

使用同版本构建的 `-plugin.zip`。支持本地执行与 ZIP 导入的宿主可使用该包。GitHub 自动生成的源码压缩包用于阅读代码及项目安装，目录结构与插件不同。

也可以将插件解压到空文件夹，在该文件夹打开 PowerShell，按下列命令把运行程序复制到旁边的独立工作区。不要把个人项目保存在插件缓存里。

```powershell
$entry = (Resolve-Path -LiteralPath '.\skills\lyric-mv\scripts\start.mjs').Path
$work = (New-Item -ItemType Directory -Path '..\音乐工程').FullName
node $entry --workspace $work install
node $entry --workspace $work examples
node $entry --workspace $work check press
node $entry --workspace $work motion press
```

## 三个教学工程

| 命令中的工程名 | 适合练习 | 素材范围 |
| --- | --- | --- |
| `moon` · 借一盏月光 | 机械飞蛾、角色眼神、光源和景深 | 人物表演集中于眼神，没有全身绑定示范 |
| `tide` · 潮汐邮局 | 信封、邮戳、纸飞机和海岸灯塔的空间衔接 | 公开版使用程序绘制场景 |
| `press` · 回声印刷所 | 歌词排版、变速节拍与动态图形 | 原创器乐和定时文字 |

## 制作流程

- **听歌与分镜**　分析节拍、能量和歌词时间轴。选定视角、动作、光源及镜头理由。支持 LRC、SRT 和待标时间文本。
- **美术与动画**　管理原画和图集，组合姿势序列、三维模型、程序绘制、灯光和字幕。检查脸、手、服装、重心与跨镜一致性。
- **样片和全曲**　查看逐镜关键帧和无字幕画面，渲染带声样片，按需分段续渲。可选 1080p、4K 等输出规格。
- **审片与交付**　记录问题和修复结果，复查相邻镜头，保留影片与可编辑源码。自动检测用于发现技术问题。创意、表演、声画效果需要对实际影片做视听审查。

[素材与镜头配方](lyric-mv/docs/RECIPES.md) · [程序架构](lyric-mv/docs/ARCHITECTURE.md) · [技能说明](.agents/skills/lyric-mv/SKILL.md) · [测试与打包](DEVELOPMENT.md)

## 使用范围与致谢

本项目公开供查看和下载，新增代码与文档暂未授予开源许可。感谢 Nyankomint 的 [world.execute(me); Lyric MV](https://github.com/Nyankomintsu/world-execute-me-lyric-mv)。上游组件保留原 [MIT 许可](lyric-mv/vendor/LICENSE) 和署名，详见[使用范围](lyric-mv/NOTICE.md)。

图像生成、视频生成和视频理解由宿主提供，取决于账户和工具权限。插件不附带模型、密钥、付费额度或商业歌曲。需要外发素材时，先核对素材权限及费用。个人创作保存在本地，分享前请自行确认内容与授权范围。
