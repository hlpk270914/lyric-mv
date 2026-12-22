# 制作配方与镜头接口

## 先听，再分配任务

`plan` 根据实际音频给出段落候选、能量高点、歌词索引和镜头任务。每曲独立写 `direction.json`。采用实际观察的参照图登记 `references[].file` 和 `observation`。如果只有故事或外部影片，使用文字描述并注明真实查看范围。`assets` 中每项写唯一 `id`，可选 `type`、`supplied`、`performance`、`articulated`、`spatial`、`reactive`、`isolated` 等提示，或直接写 `route`。在对应镜头使用 `needs` 列出代码生成的道具。生成的 `production-plan.json` 可查看哪些需求仍未分镜、哪些尚无同名文件。

对已确认的时间网格，使用 `"beatMap":{"source":"真实来源与单位说明","seconds":[0,0.5,1]}`。这是格式示例，替换为本曲的秒数。程序保留原始检测结果和指定时间点。高能量不一定是情绪峰值，听清歌词主语和转折再确定镜头长度。暂未打轴的行会阻止正式交付。

## 素材如何进入工程

优先检索[云端目录与特效](CLOUD.md)。新共享引用使用独立的 cloud: 配方，二进制输入继续用 @代号。以下 shelve 为旧工程兼容路径，会另存本地副本。

| 要求 | 优先考虑 | 常见返工点 |
|---|---|---|
| 动态文字、节拍驱动、有限几何 | Canvas、SVG 预渲染、WebGL、代码造型 | 可读时间、重复、装饰争夺主角 |
| 人物近景或复杂环境 | 用户授权原画、宿主图像生成、分层绘制 | 先做设定和近景对照，分别生成眼神和关键姿势，避免整图变形 |
| 跑动、手部接触、大幅转身 | 连续原画、骨骼与绑定、可靠的实拍或获授权视频生成 | 固定身份、四肢、接触、遮挡、时间一致性 |
| 多角度产品、空间和机构 | 程序化几何、自包含 GLB、外部三维软件 | 相机尺度、材质粗糙度、环境光、投影和焦平面 |
| 需要动态雾、折射或复杂模拟 | 自定义着色器或外部离线渲染 | 层间光向、线性空间、Alpha、反光和接触阴影 |

需要生成时由 AI 选择宿主可用的图像或视频工具。先说明要什么构图、分层、尺寸、角色约束、光向、哪些内容必须保持。以同一份批准的设计作为编辑参考，记录真实提示词与文件，不把目标分辨率当作交付尺寸。没有生成能力时可选择合法的在手素材、程序作画、建模或明确待补的镜头。插件不会自行发送音乐到外部，也不自动采购服务。普通多色底需要专门的抠图、透明素材或人工遮罩，色键不能可靠重建被挡住的身体。

```powershell
node mv.mjs assets 初雪 --recipe "素材\清单.json"
# 仅限明确选择旧本地库
node mv.mjs shelve 初雪 --asset lead
```

以下 JSON 是配方格式示例，使用前换成真实相对文件、来源、用途与实测坐标。路径相对配方本身，导入后无需继续依赖原路径。教学工程可用 `examples/recipe.json` 试做。`shelve` 需要所有祖先明确登记 `reusable: true`，示例的默认值为 false。

```json
{
  "items": [
    {"op":"import","id":"lead","source":"lead.png","origin":{"source":"填写具体来源","method":"填写实际创作工具或取得方式","rights":"填写授权范围","reusable":false}},
    {"op":"image","id":"figure","from":"lead","key":{"rgb":[0,255,0],"threshold":15,"softness":18,"despill":true}},
    {"op":"split","from":"figure","parts":[{"id":"poseA","crop":[0,0,256,256]},{"id":"poseB","crop":[256,0,256,256]}]},
    {"op":"atlas","id":"poses","from":["poseA","poseB"],"cell":[256,256],"columns":2}
  ]
}
```

- 有顺序的配方按当前版本寻找上游。`@lead` 指向当前版，`@lead~版本前缀` 可锁定旧版，命令会给出前缀。导入可加 `sha256` 核验原件。`assets.json` 记录原文件名、方法、输入、处理参数、原件尺寸和各版本 SHA-256。重新配方会创建新版本，已有镜头可保持旧版。
- `image` 支持 `crop`、`resize`、`fit`（contain、cover、inside）、`grade`（brightness、saturation、hue）、`mask`（素材代号）、`maskChannel`（alpha 或亮度）、`invert`、`normal`（从高度亮度生成切线空间法线）。同尺寸遮罩和色键先处理，随后计算法线、裁切、适配和调色。法线按数据贴图使用，不做色彩增强。
- 影片先 import，再加 `{"op":"clip","id":"walk","from":"movie","start":1.25,"seconds":2,"fps":24,"width":1920,"alpha":false}`。按显示时间转换为恒定帧率，透明序列导出 PNG，普通序列采用高质量 JPEG。不会补画动作。检查实际源帧率、色边及尾帧。原声需要单独进入音轨。切段处理可控制临时占用。
- 共享库由 `shelve` 写入 `library/`。复用时配方加入 `{"op":"library","key":"代号~命令给出的16位版本"}`。取用会复制到本曲，便于迁移。原有直接文件名仍可用，未登记来源会提醒复查。
- GLB 使用单文件内嵌资源。不要让模型在运行时请求网络或外部贴图。压缩扩展、需要附加解码器的模型和未知外部视频格式要先试载。Blender 等软件可以导出兼容 GLB 或可解码影片，未配置专用工程转换器。

## 分镜和合成

`project.json` 的 `shots` 按 `at` 递增，从 0 开始。末点由下一镜或歌曲时长决定。`hit`、`at` 是歌曲秒数，关键帧、曝光和图层出入使用镜内秒数。`intent` 说明画面，`action`、`cameraNote`、`hitSource`、`cutReason` 分别写动作、机位、实际依据和转场理由。保留 `draft:true` 直到定稿。关键词按已打轴的行号从 1 计。

```json
{
  "id":"Catch","at":0,"hit":0.65,"view":"portrait","style":"stage","enter":"cut",
  "cast":"keeper","performance":"acting","motionRegion":[0.3,0.18,0.42,0.51],
  "intent":"她听见滴答声，短暂睁眼。","draft":true,
  "camera":{"x":[[0,0,"soft"],[1.2,14]],"focus":1,"aperture":3},
  "layers":[
    {"id":"room","solid":"#17273a","depth":0.2,"scale":1.1},
    {"id":"shoulder","group":true,"x":960,"y":540},
    {"id":"look","parent":"shoulder","atlas":"@poses","width":720,"exposures":[[0,0],[0.65,1]]}
  ]
}
```

上例需要先登记 `"cast":{"keeper":{"sheet":"@lead","design":"填写核准的脸型、发式与服装识别点"}}` 和对应的素材。图层按从后到前排列。父节点在前，子层相对父节点定位。默认中心为 960、540，统一设计坐标 1920×1080。父层变换可用于铰接物件，复杂身体动作需要专门的骨骼或姿态。`motionRegion` 是检测框的左、上、宽、高占画面比例。

| 项目 | 参数 |
|---|---|
| 来源 | 每层一种。`file`、`frames`、`atlas`、`sequence`、`model`、`solid` 或 `group:true`。`plate` 镜头用 `image` 或 `frames`。序列索引从 0 计。无曝光表时按 fps 或镜长均分 |
| 几何与光 | `x y rotate scale opacity depth anchor width height fit`，等比缩放。`rotate` 为度，`anchor` 为相对锚点。`camera` 的 `x y rotate zoom focus aperture` 控制分层位移、变焦与近似焦外。透视和真实深度请用三维镜头 |
| 时间 | `from until offset speed fps loop exposures`。曲线为 `[[秒,值,"到下一点的缓动"],[秒,值]]`，可用 smooth、soft、linear、in、out、hold、sine、spring。模型可用 `clip` 选 GLB 的动作名 |
| 合成 | `mask invertMask feather composite blur brightness saturation`。遮罩读取 Alpha。位移平面可用 `shutter` 指定 0 至 1 帧的时间宽度，在独立画布等权采五次。逐格人物避免混出重影 |
| 三维 | `{"id":"prop","model":"@clock","clip":"Rise","yaw":[[0,0],[2,36]],"distance":4,"lightAt":[-3,4,5]}`。支持 pitch、yaw、roll、eyeX、eyeY、光色、强度与环境光。多个物体需互投阴影或发生碰撞时，放在一个自定义场景 |
| 转场 | 新镜 `enter` 可选 cut、fade、circle、diag、push、scan、zoom、slices、grid、glitch、dissolve、shatter。人物进出采用 cut 或 fade。默认锁定前镜末帧，`outgoing:"live"` 允许前镜继续运动，需留出动作把手。`blend` 默认 0.35 秒，最多新镜时长的 40% |

## 自定义镜头

将脚本放到本曲 `scenes/`，镜头写 `"style":"custom","script":"scene.mjs","three":true`。也兼容不写 script 的工程根 `scene.mjs`。可导出同步 `draw(g,s)`，或导出异步 `setup` 预载后返回同步绘制函数。把图像和模型列在图层或 `resources` 中。浏览器只按登记路径提供素材。

```js
export async function setup({width,height,three,images,project,compose,curve,data}) {
  return function draw(g,s) {
    s.compose(g,s)
    const tick = s.a.onset
    g.globalAlpha = Math.min(1,0.18+0.62*tick)
    g.fillStyle = '#ffd18f'
    g.beginPath()
    g.arc(880,510,6+3*tick,0,2*Math.PI)
    g.fill()
  }
}
```

`s` 提供 `t`、`dt`、`u`、`duration`、`shot`、`project`、`image`、`images`、`line`、`clean` 和 `a`（beat、onset、rms、low、mid、high）。用绝对秒数和固定种子计算位置，随机跳帧也应一致。模拟类动作先烘焙，避免依赖上一帧残留。三维使用 `three.T`、`three.renderer` 及 `three.world(scene,camera)`。场景之间共享渲染器，必须显式设置帧状态。`/web/lens.mjs` 的 `makeLens` 读取透视深度，提供焦距、光圈和有限采样的体积光束。实例见完整教程 `projects/moon/scenes/moon.mjs`。

## 混音

```json
{
  "mix":{
    "music":{"db":-2,"fadeIn":0.08,"fadeOut":0.4,"duck":[{"at":1,"seconds":0.6,"ramp":0.1,"db":-2}]},
    "tracks":[{"file":"@tick","at":1.25,"trim":0.02,"seconds":0.4,"db":-9,"pan":0.15,"fadeOut":0.08}],
    "masterDb":-1,"limiter":true
  }
}
```

`at` 为歌曲落点，`trim` 是源起点，`seconds` 是最长使用量。短音效按实际剩余样本裁切，淡入与淡出之和不得超出可用段。声像 -1 为最左，1 为最右。默认开启限幅，复核过载和呼吸效应。没有 `mix` 时直接使用主音轨。试听 `audio.wav`，再听压制后的 AAC，避免只看峰值决定声音。
