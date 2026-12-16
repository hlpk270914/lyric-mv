# 角色表演与事件特效

本章适用于不同歌曲和角色。旧分镜、音频、图集、序列、视频拆帧、GLB 图层和自定义场景均可继续使用。只做二维时不用安装 Blender。已烘焙的模型在浏览器中离线回放，调骨架或重烘焙时才调用 Blender。

## 1　先看动作，再选工具

主创 AI 先看原画、连续实片与无字构图，明确谁在动、力从哪里来、何处接触以及镜头内有没有换面。执行 `node mv.mjs plan 片名`。逐镜查看 `production-plan.json` 中的 `script[].movement`，也可用 `node mv.mjs motion 片名` 单独生成 `motion-plan.json`。这两条命令不会自行重写已完成的表演。初筛使用明确的镜头条件和中英文动作词，无法从一句文案确认服装、表情、动作质量或真实接触。AI 需据分镜和样片作最终选择，直接完成所需的建模、编舞、合成、试放和返修。普通技法选择不需要让用户逐镜决定。

| 镜头条件 | 首选 | 必须核对 |
| --- | --- | --- |
| 凝视、眨眼、微表情、插画特写 | drawn，定妆原画和匹配角度的手绘差分 | 眼神方向，眉眼和五官跨帧一致，眼睑与呼吸有先后 |
| 单一视角内伸手、点按、拿起道具 | rig2d，肩肘腕分层与两段逆运动学，手指另画 | 接触点、握持遮挡、肩胛移动和手腕减速 |
| 重心大幅转移、跑、跃、转体、失衡、绕拍 | blender，带蒙皮的空间骨架，脚底和指端设约束 | 起势、足底、膝肘方向、透视、穿插、头发与服装滞后 |
| 动作复杂又要求画稿质感 | hybrid，三维作空间依据、远景剪影或三渲二，近景接回画稿 | 对齐脚尖、手势、发型、眼线、光向和透视，在明确动作处交接 |
| 有意停顿、正文排版、无角色镜头 | hold 或 existing | 保护停顿与主题回收，保留原有制作方式 |

镜头可写 `motionPlan`。布尔值 `signals` 覆盖词面线索，支持 locomotion、turn、reach、close、contact、depth、break、bloom、quiet。角色未登记时用 character 补充判断，但正式人物仍要登记原角色表。keepPainting 让复杂动作优先考虑混合方案。mode 默认 auto，手动指定需写 reason。脚本不会把单独的 rig 字段、移动的镜头或变化的背景当作连续表演的证据。

```json
{
  "motionPlan": {
    "character": true,
    "mode": "auto",
    "signals": {"turn": true, "contact": true, "close": false},
    "keepPainting": true
  },
  "fxPlan": {
    "kind": "orbit", "level": 0.72, "events": [32.48, 33.13],
    "protect": ["lyrics", "face"], "boxes": [[80, 742, 880, 270]]
  }
}
```

events 是递增的歌曲绝对秒，必须落在本镜范围内。accentCandidates 只是从本镜起音中提取的备选，不能充当已确认的脚步或歌词落点。显式曝光表会给出不同姿态数与最长持帧估计。循环、脚本内手写曝光和遮挡仍需看实际画面。

## 2　先试最难的镜头

1. 把素材出处和使用范围落实到本地，现有项目先做 checkpoint。用角色正侧背和动作关键角度确认比例。只有单张图时，背面、深度、关节和隐藏服饰是待设计部分。先搭剪影与关节，按参考设计可见面，避免声称从单图精确重建全身。
2. 先画关键受力姿势和触点，再补加速、惯性、脚尖滚动、髋肩反扭、眼神和服装的跟随动作。身体、手脚、发梢不可同时起停。用世界坐标检查承重足，移动机位先扣除相机位移。干净画面仍应读得出动作。
3. 有可用的授权模型时先检查蒙皮、骨名、比例、动作范围和衣摆。现成内嵌 GLB 可直接走原 assets 配方和 stage 图层，或用下方自定义渲染。缺少 Blender 时可用已经烘焙的 GLB，或逐帧绘制多角度动作。无法满足连续动作时记录缺口，不用平移、拉伸或重复倒放一张图补足。
4. 对复杂远景先试三渲二与色块剪影。需要质感的贴图用 original 模式，或以骨架为底稿另画特写。检查远近切换、镜头反射和道具是否复用同一时刻的关节变换。
5. 自主比较同一段落的旧版、无特效版和带特效版，保留画面与动作更好的一种，记录依据。全部节拍以实际音源为准。

## 3　独立测试和烘焙

Blender 4.5 LTS 已在本地走通过。查找顺序是显式 --blender、环境变量 LYRIC_MV_BLENDER、相邻 work-tools/blender、平台常用目录和 PATH。没有自动下载。请仅使用受信的软件和工程。启动参数关闭自动执行脚本，不能替代对输入文件来源的核实。桥接器只读模型或数值资料，不执行由配方提供的 Python。

以下步骤在套件目录的 PowerShell 内进行，用一个新建或已存在的测试项目替换 Test。示例只用两段几何体检查绑定、关节和接触光，正式影片另做角色设计。

```powershell
node mv.mjs motion Test --probe
New-Item -ItemType Directory -Force -Path projects/Test/art
Copy-Item -LiteralPath examples/contact.rig.json -Destination projects/Test/art/contact.rig.json
node mv.mjs motion Test --install --bake art/contact.rig.json --name Leaf --source "随附的两节数值样例" --rights "本机测试"
```

- --install 复制 motion-kit.mjs、motion-stage.mjs 到本项目的 scenes。相同内容可再次执行，同名不同内容会停止并保留自定义文件。模块和调用它的场景纳入原有版本摘要与检查点。没有使用模块的项目无需执行安装。
- --bake 接受 art/ 下的 .rig.json、单角色 .blend 或内嵌的带骨骼动作 .glb。材质贴图应打包，外链库应本地化。纯约束先烘焙到姿态骨。外部模型在输入软件里另存独立角色场景。GLB 重新采样按项目帧率，片段时长不符时停止登记，推荐直接导入原 GLB。Blender 的不同约束、驱动、NLA、物理缓存和自定义材质不保证都能保留，逐一对照实际导出文件。
- 每次输出到 art/bakes/编号-随机后缀/，包含 actor.blend、actor.glb、rig-report.json、baked.json 和本地登记配方。导出后检查内嵌资源、蒙皮、动作、时长和骨架采样变化，随后通过已有素材版本登记。检查表不会替代最终视觉验收。只给当前工程登记使用范围，默认不写可复用素材库。
- .rig.json 的 format 为 lyric-rig/1，fps 为整数。bones 按父级在先声明 name、head、tail、可选 parent。meshes 每个色块包含 name、color、vertices、faces 和逐顶点 weights。顶点为米制 XYZ，Z 向上，三角或四边面用零起点索引，权重为骨名或总和 1 的至多四骨字典。clips 的 keys 为从帧 0 严格递增的 [帧号,姿态]。每个姿态按骨名提供 [头部X,头部Y,头部Z,qw,qx,qy,qz]，坐标相对骨架，旋转为相对绑定姿势的世界增量单位四元数。同一动作各帧声明相同骨集，其余继承父骨。桥接器转换到父级局部曲线，处理四元数符号，按帧导出。具体见 examples/contact.rig.json。数值建模和编舞由主创按本片制作。
- 任何版本变更后重跑 build 和 motion。若只需要二维函数，可以只 --install，不启用 three。

## 4　镜头接口

安装后在已有 project.json 的 shots 中按实际时间插入如下自定义镜头，保留原有的标题、音源和其他镜头。独立示例从 0 秒开始，需有至少 1.4 秒音频。

```json
{
  "id": "Turn", "at": 0, "hit": 0.57, "draft": false, "intent": "关节带动叶尖触光",
  "action": "上臂回摆，叶尖伸向接触点", "style": "custom", "script": "motion-stage.mjs",
  "three": true, "resources": {"actor": "@Leaf"},
  "actor": {"clip": "Tap", "height": 1, "span": 1.67, "center": [0, 0.5],
            "x": 960, "y": 893, "h": 600, "loop": true, "style": "cel"},
  "cues": [{"at": 0.36, "duration": 0.69, "kind": "bloom", "joint": "leaf", "offset": [0, 0.45, 0],
            "level": 0.78, "radius": 363, "protect": [[67, 804, 611, 224]]}]
}
```

actor 的 height 是角色参考高度，span 与 center 定义正交取景框，单位沿用模型。原点设在地面，调整中心以免切头或裁手。x/y 是原点的设计像素落点，h 是目标高度，yaw、pitch、angle 用度数。运动曲线沿用 stage 的镜内秒，clip 按名称寻址，offset 和 speed 用于镜内时间映射。cel 使用变形后的法线进行分段明暗与边缘光，主要用于色块材质。original 沿用 GLB 材质。角色需要不同机位时在自定义场景中调用 loadActor，模型可在 resources 中登记，免去独立网页和播放器。

高级用法在 setup 中 await loadActor(three, file, options)，每帧用 actor.frame({clip,time,x,y,h,...}) 得到 draw 和 pin。时间明确传入，pin(运行时骨名,局部偏移) 返回旋转后的设计平面坐标和深度。用 .bones 检查导入后骨名。draw(g,{ink,opacity,dx,dy}) 能反复画同一时刻的倒影、套色与实体，取下一帧前用完。若人物画在额外的镜头矩阵内，锚点与特效也要采用同一矩阵。

二维分层用 twoLink(肩,目标,上臂长,下段长,弯曲方向)，返回 elbow、tip、error 和弧度。error 非零时调整肩或目标，不拉长肢体。flow(t,时间,值,时间,值,...) 在同向的中间点连续通过，端点和折返处减速。指尖只在触碰时锁住，弯指原画采用一致的袖口定位。真人与角色不可用整图扭曲冒充关节运动。

## 5　特效的美术与强度

主创为歌曲设计一套可以变奏的特效。优先让观众看见一个动作产生后果。整理接触与重拍，预备阶段收暗或蓄势，高潮显露结构、速度、色彩和纵深，结束时自然消散。选一两种主要材质贯穿全曲，如折光玻璃、液态金线或带刮痕的印刷色。大场面要敢于变化，安静段保留空气与余韵。

- wake 对应高速擦过、足迹或掠水。fracture 用于撞击与空间破开。orbit 对应旋身或绕行。pulse 用于接触和回应。bloom 用于主题显影和花瓣生长。none 保留安静。可按歌曲另画，当镜头没有触发依据时不强加。
- 使用 accent(g,歌曲秒,参数)。传 at、duration、x/y、radius、angle、sy、seed、level 及三枚 #RRGGBB 色值。pass 可为 back、front 或 all。先画环境与后景，再画人物，最后画少量前景。时间和种子固定，允许断点续渲。叠加多个时刻前确认亮度没有累积失控。
- motion-stage 默认按 cues 绘制，也可用 fxPlan.events。protect 中的对象名供导演复查，实际遮罩要给 cues[].protect 或 fxPlan.boxes 填 1920×1080 设计坐标的 [x, y, 宽, 高] 矩形数组。跟随关节时用 joint 与局部 offset，一次落脚后留在地面的光迹须另按地面和相机位移投影。使用自定义脚本时按需要消费 fxPlan。
- 眼口、指端接触、歌词整行和视觉重音有优先权。光晕不应淹没手形或字口，片段间不要持续全屏高亮、随机抖动或以频闪替代节奏。原速、静音、去特效和无字画面都要检查。亮度抽检只能提示问题，不能证明观看安全。

## 6　回读已导出的骨架

`node mv.mjs motion 项目名 --verify` 用 Three.js 在 CPU 上重新读取镜头引用的 GLB，不需要 Blender。逐个动作按项目帧率和接触区间端点采样。项目内的 `motion-plan.json` 会记录模型摘要、运行时关节名、运动关节数、最大相邻采样位移及首尾姿态差。检查 `alerts`，再按相应时间查看真实画面。这个过程只读骨骼变换，不检测皮肤穿插、发片碰撞、字幕遮挡、受力是否自然或观众是否喜欢。

- 在上面的示例中，可把下面的对象加入该镜的 `motionPlan`。它会复核完整的动作片段，不用先渲染整曲。自定义场景用 `resource` 指定 `resources` 里的模型键，`clips` 列所用的片段。固定机位下的单个模型可以省略 resource。命名时让网格与骨骼使用不同名字，实际骨名以模型复核结果的 `jointNames` 为准。
- `loops` 仅列要求首尾衔接的片段。独立模板会识别 `actor.loop`。相差超过 0.0005 个模型单位或 0.25° 时提示人工核对，包括可能有意保留的根位移。该数值是本工具的工程提示阈值。一次性的转身、跌落不需要首尾一样。
- `contacts` 用片段内秒数。检查点默认在关节原点，可设 `offset` 为骨局部偏移，或设 `rest` 为绑定姿势下相对骨头起点的世界偏移，二选一。坐标沿用导入后的 Three.js，Y 向上。axes 取 x、y、z、xy、xz、yz、xyz 之一。根据角色大小、景别和目标精度自行给 tolerance，单位与模型一致。
- 在原地奔跑的循环里，`travel` 是支撑期间角色应随世界向前移动的总向量，复核时按区间线性加回。maxDrift 是补偿后各采样点偏离区间首点的最大距离。变速、斜坡、滚动鞋底和曲线运镜须再按场景实际变换检查接触轨迹与最低鞋底顶点。不要把脚踝固定和鞋尖落地混为一谈。

```json
{
  "resource": "actor",
  "clips": ["Tap"],
  "loops": ["Tap"],
  "contacts": [
    {"clip": "Tap", "joint": "arm", "from": 0, "to": 1,
     "axes": "xyz", "travel": [0, 0, 0], "tolerance": 0.001}
  ]
}
```

数值配方烘焙后还会自动回读 GLB，逐个核对声明的关节关键帧，明细在烘焙目录的 `playback-check.json`。配方采用米制。默认导出误差超过 0.5 毫米或 0.25° 时保留工作文件并停止登记，先查坐标、动画约束和导出采样。外部 .blend 或 .glb 可在 --bake 时加 --verify 生成回读记录，缺少数值源键时不作配方对比。

## 7　实片验证

先用 check、board、sample、play 覆盖最困难的接触、切换和强光，再做整曲。把同一个时刻放在两段不同的采样顺序中，查回放和续渲一致性。对照镜头端点、姿态弧线、脚底世界位置、持物和反光，检查分段边界。另查 4K 实际帧与缩小后的歌词。记录重画和返修，技术通过不自动签署艺术验收。
