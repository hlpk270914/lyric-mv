# Lyric MV

**一套在本地制作原创音乐影像的工作流，包含 Codex 技能、制作程序与三个可运行的教学工程。**

从一首歌开始，可以先做故事和人物定妆，挑最难的十几秒试拍，再决定全曲的镜头和动作。制作过程会保留素材、镜头表、版本信息与审片记录，方便继续修改。

[下载 2.0.1 插件 ZIP](https://github.com/hlpk270914/lyric-mv/releases/download/v2.0.1/Lyric-MV-2.0.1-plugin.zip) · [下载源码 ZIP](https://github.com/hlpk270914/lyric-mv/releases/download/v2.0.1/Lyric-MV-2.0.1-source.zip) · [制作手册](lyric-mv/README.md) · [美术验收](lyric-mv/ART.md) · [使用范围](lyric-mv/NOTICE.md)

![教学工程《借一盏月光》中的钟表匠眼神原画](lyric-mv/examples/moon/source/assets/iris-e7a8e662e9c80a93.png)

*《借一盏月光》的原画之一。示例使用 AI 辅助绘制的眼神差分、程序合成的音乐和三维机械飞蛾。*

## 选一种安装方式

### 在 Codex 项目中使用

建议 Windows x64、Node.js 24（含 npm）、Python 3.12 x64、支持 WebGL2 的 Chrome 或 Edge。首次安装需联网下载依赖及 FFmpeg。请使用新的目录，保留隐藏的 `.agents` 文件夹。

1. 克隆仓库或解压上方的源码包。在同时包含 `.agents` 和 `lyric-mv` 的根目录打开 PowerShell。
2. 运行以下命令。安装器会在当前工程内安装依赖并检查桌面环境。

```powershell
node .agents/skills/lyric-mv/scripts/start.mjs locate
node .agents/skills/lyric-mv/scripts/start.mjs install
node .agents/skills/lyric-mv/scripts/start.mjs examples
node .agents/skills/lyric-mv/scripts/start.mjs check tide
node .agents/skills/lyric-mv/scripts/start.mjs sample moon --start 9 --seconds 2 --height 540
```

3. 在 Codex 打开此根目录。提供自己的音频、可选的歌词与参考图。可从这段请求开始。

> 请用 $lyric-mv 给附件里的歌曲做一支原创 MV。先听全曲，再根据情绪和歌词选择画面语言。人物先看无字幕近景、全身和动作连续性。请先选择最难的一段制作带声样片，审看并返修后再扩展全片，最后交付 MP4 和可编辑工程。

不使用技能时，进入 `lyric-mv` 文件夹，运行 `node mv.mjs doctor` 或双击 `启动制作.cmd`。更多命令见[制作手册](lyric-mv/README.md)。

### 使用独立插件

下载文件名以 `-plugin.zip` 结尾的发布附件。支持本地执行与 ZIP 导入的宿主可使用该包。GitHub 自动生成的源码压缩包用于阅读代码及项目安装，目录结构与插件不同。

也可以将插件解压到空文件夹，在该文件夹打开 PowerShell，按下列命令把运行程序复制到旁边的独立工作区。不要把个人项目保存在插件缓存里。

```powershell
$entry = (Resolve-Path -LiteralPath '.\skills\lyric-mv\scripts\start.mjs').Path
$work = (New-Item -ItemType Directory -Path '..\音乐工程').FullName
node $entry --workspace $work install
node $entry --workspace $work examples
node $entry --workspace $work check press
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
