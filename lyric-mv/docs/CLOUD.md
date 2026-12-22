# 云端素材与特效 · 2.2.0

[中文目录](https://github.com/hlpk270914/lyric-mv/tree/assets)（联网）按七类展示用途、观众实际看到或听到的效果、风格、镜头、体积、范围、局限和预览。可在 GitHub 页搜索文字，或从制作目录运行下列命令。普通制作交给 $lyric-mv，给出歌曲、意图和可选参考即可。无需自行同步素材分支。

## 分镜时先查目录

```powershell
node mv.mjs catalog --query 水面 --max-bytes 65536
node mv.mjs catalog --category 特效 --style 粒子
node mv.mjs preview-asset 初雪 --key echo-bloom@1.0.0
node mv.mjs cloud-use 初雪 --key echo-bloom@1.0.0 --as glow --params '{"energy":1.25}'
node mv.mjs plan 初雪
node mv.mjs fx-compare 初雪 --start 2 --seconds 4 --height 720
node mv.mjs hydrate 初雪
```

命令以 PowerShell 7 为例。用 `--shot` 筛景别或用途，`--status candidate|verified|deprecated` 筛候选、已验证和已弃用。体积为单项本体字节，取用另算依赖。关键词匹配标题、作用、效果、示例与不适用条件。预览命令只取指定缩图或试听，显示真实临时路径。只想看目录无需工程。目录是创作参考，允许不用库。按需要分批选择，可先做试镜再增加其他镜头。所有本曲已锁定资源共用同一任务目录，长片应按镜头控制选择量。

多项使用独立的云端配方交给 `assets 初雪 --recipe 选择.json`。例如

```json
{"items":[
  {"op":"library","key":"cloud:pearl-match@1.0.0","as":"join","params":{"vx":140}},
  {"op":"library","key":"cloud:echo-bloom@1.0.0","as":"glow","params":{"wind":-0.23}}
]}
```

图片与 WAV 使用 `@代号` 接现有图层、设定图与混音。数值配方在自定义镜头的 `project.cloud.glow`，依赖如 `project.cloud.join.dependencies['ripple-film']`。动作与运镜函数见 `web/cloud-motion.mjs`，特效见 `web/cinematic.mjs`。只接入明确需要的函数。下载物只提供数据，程序和 Shader 随经过审查的本地运行包分发。可重新绑定同一代号调整参数，改版前先 checkpoint。需要回到原有素材时用 restore 到新项目。

## 标志性镜头与日常镜头

在 `direction.json` 明确母题、表演、光线和声音怎样共同引起下一镜。先看无字主帧，再试最难的表演与过渡。每镜 movement.design 给出可修改的艺术预期、技术建议、触发来源与六阶段时序。signatureTest 从指定镜头或强调程度选出试拍候选。检测到的起音要听音确认。不要让所有镜头同样热闹，也不要把节制当成唯一选择。

在 shot 中加入以下字段即可把预设接入画面。at 采用歌曲绝对秒，必须在本镜内。坐标以 1920 × 1080 为基准。层按书写顺序合成，boxes 用左、上、宽、高指定保护区。三种类型可以按需单用、组合或放弃。

```json
{"fxPlan":{"signature":true,"purpose":"把水中的一点亮光交给岸上的灯室","effect":"水面先变亮，飞沫汇入光珠，落下的余光延续到下一镜","events":[3],"boxes":[[60,894,1800,160]],"layers":[{"kind":"bloom","asset":"glow","at":3,"x":1125,"y":817,"waterY":817}]}}
```

- bloom 用分层光晕、空气散射近似、风向与重力、粒子拖尾和破碎水面反射。需让主体遮住光束时，在自定义场景分别于主体前后调用 `drawSpectacle(g,{t,at,x,y,waterY,params,layer})`，依次传 light 和 air。把光色传给材质、投影和角色侧脸，触点跟随关节。
- field 用本地 WebGL2 顶点与片元着色器生成 GPU 星流。ink 以随时间演变的噪声轮廓叠染。可共用 energy、spread、hue；field 还接受 wind、count。使用 `trackLens` 按深度平面计算进出停顿、相机偏移、景深和焦点。配合原有 pose、遮罩、三维层、post.exposure、post.glow 与运动模块。真实流体、布料碰撞等复杂模拟仍需另行计算并导入。
- `fx-compare` 在 out/fx-* 输出同帧区间、同混音和同尺寸的 on.mp4、off.mp4 与比较记录。仅切换上述图层与响应 `project.noFX` 的自定义效果。基础美术、旧版独立脚本和调色保留。自定义脚本要实际响应开关。校验两片、听音并看原速与慢放，登记哪些空间关系更清晰、哪些细节过曝或遮住表演。比较文件不覆盖正式样片或审片凭证。
- 刻意停顿可在镜头写 `"holds":[{"from":0.5,"until":1.25,"reason":"凝视水面等待钟音"}]`。使用镜内相对秒。只有完全覆盖实测静止区间才标注，保留告警原文和人工复看。技术读数、审美判断与用户认可分别记录。

## 回存与可见性

仓库公开。只提交已核实可跨作品复用、可在公开仓库分发的通用组件，逐个检查依赖、来源、许可、画面、声音和预览元数据。排除作品、角色私照、歌词、歌曲、私人教学素材、机器路径和凭据。程序只能筛查结构与部分敏感标记，不能判断真实权利。无授权时留在原工程，不执行发布。先独立制作后复用，勿让配色或旧角色支配新片。

```powershell
node mv.mjs cloud-stage 初雪
node mv.mjs cloud-save 初雪
node mv.mjs cloud-save 初雪 --publish
node mv.mjs deliver 初雪 --to "..\初雪交付"
```

第一步返回任务专用目录。在其中生成独立副本，保留唯一原件。第二步只做本地结构和体积预检，第三步凭已授权 GitHub CLI 或环境令牌发布。外部暂存区可使用 `cloud-save --stage 目录 [--publish]`，外部目录不会自动删除。无需任何令牌即可在 GitHub 匿名额度内读取公开素材。额度不足时检查网络、登录或稍后重试，不把凭据写入项目。

manifest.json 只有 entries 数组。以下为格式示例，替换为实际审查通过的文件和文字。

```json
{"entries":[{"id":"drop-sample","version":"1.0.0","title":"落点","category":"特效","purpose":"让触点提前受光","effect":"光圈从水面向外扩散","style":"水彩","shot":"侧面近景","source":"独立创作的数值曲线和实拍测试帧","license":"Lyric-MV-Original","original":true,"reuse":true,"distribute":true,"dependencies":[],"params":{"energy":[0,2]},"example":"将能量传给水面光层","avoid":"高亮背景需要压低亮度","timing":"按秒，单次，从静止到消散，锚点为水面","status":"candidate","file":"drop.json","preview":"drop.png"}]}
```

- drop.json 例为 `{"energy":1.1}`。参数仅限有限数值、声明范围和固定字段。依赖写作 id@版本，必须全部能解析且无环。二进制本体只接受 PNG、JPG、WebP 或 WAV，参数表为空。单个本体上限 8 MiB，JSON 上限 64 KiB，单个预览 512 KiB，单批 24 MiB。索引上限 1 MiB，达到前先分片升级。禁止任意远程脚本、压缩包与本地绝对路径。
- 许可字段支持 Lyric-MV-Original（仅限本仓库展示与工作流复用）、CC0-1.0、CC-BY-4.0、Permission。非原创或专项许可须填 permission 权利依据。保留署名与上游义务。verified 须有 evidence 及可复核实物，未经验证保留 candidate。禁止同版改写。新内容用新版本，提交冲突时重新读索引并合并，不强推。
- 云端只存按 SHA-256 分组的本体与预览、中文说明和索引。只访问固定仓库。不同用途的同名分支会阻止写入，维护者需先在 cloud-github.mjs 配置独立分支并核实对应的拉取排除项。

## 省空间与恢复

默认只克隆代码。已有全分支工作树可增加以下仓库级排除规则。单分支检出本身只跟踪 main。先看原配置，恢复时只撤销自己加的规则，不改全局配置和历史。

```powershell
git clone --branch main --single-branch --no-tags https://github.com/hlpk270914/lyric-mv.git
git config --local --get-all remote.origin.fetch
git config --local --add remote.origin.fetch "^refs/heads/assets"
git config --local --fixed-value --unset-all remote.origin.fetch "^refs/heads/assets"
```

查询和预览只读目录及选中预览。首次取用把每个别名的仓库、提交、版本、参数、依赖、路径、大小和摘要写入 cloud.lock.json。读取按提交固定。失联且无缓存时列出缺项。任务目录内同一哈希只取一次，流式写入 .part 后验证，失败重试会重取该文件，不会自动切换版本。已选本体按工程共用，不为每个分块再复制。库不解压，解压预算为零。按原分段编码流程处理长片，渲染预算按帧数 × 宽 × 高 × 3/8 加每秒 384000 字节及 32 MiB 余量估算，实际编码体积受内容和编码器影响。

- 预览、暂停和返修不清理。核验 deliver 后自动移除任务下载、残片、预览、可验证的云端混音派生轨与已回读且未变动的专用暂存。cloud.usage.json 单列载荷峰值、清理量、残留与原因。中断后用 hydrate 恢复。明确放弃临时取用可用 `node mv.mjs cloud-clean 初雪 --abandon`。活跃工程锁、异常路径、链接、陌生文件或未回读的暂存会阻止相应删除。
- 创意输入、场景、快照和审片输出保留。工程与快照只引用共享库。MP4 可单独播放，恢复编辑依赖网络和固定提交可用。用户明确需要离线工程时用 `deliver 初雪 --to "..\初雪离线" --offline`，嵌入选中依赖，首次安装程序依赖仍需网络。旧 shelve 与旧 library 键保留本地复制语义，只用于旧项目或明确要求。
- 实施依据见 [Git 负向 refspec](https://git-scm.com/docs/git-fetch)、[GitHub Contents 按 ref 读取](https://docs.github.com/en/rest/repos/contents)、[非强制更新引用](https://docs.github.com/en/rest/git/refs)。外部链接需联网。
