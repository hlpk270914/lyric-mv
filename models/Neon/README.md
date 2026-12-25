# Gemini Neon

[总览](../../README.md) · [四人建模](../../models/) · [原画](../../artwork/) · [分镜](../../storyboard/) · [完整目录](../../project/)

抢先碰到星门，赢来一颗星，又让它飞进四人的轨迹。

[参考立绘](reference.png) · [三维转面](views/) · [五官与表情](face/) · [双手](hands/) · [动作序列](motion/) · [对应源码](../../project/projects/arena/scenes/)

![Gemini Neon 原设与原姿势定妆](comparison.jpg)

## 六个视角

| 左侧 | 左前方 | 正面 |
| --- | --- | --- |
| ![左侧](views/01.jpg) | ![左前方](views/02.jpg) | ![正面](views/03.jpg) |

| 右前方 | 右侧 | 背面 |
| --- | --- | --- |
| ![右前方](views/04.jpg) | ![右侧](views/05.jpg) | ![背面](views/06.jpg) |

## 五官与表情

| 正面 | 转面 | 侧面 | 眨眼 |
| --- | --- | --- | --- |
| ![正面](face/01.jpg) | ![转面](face/02.jpg) | ![侧面](face/03.jpg) | ![眨眼](face/04.jpg) |

## 手部姿势

| 伸出去的右手 | 向后展开的左手 |
| --- | --- |
| ![伸出去的右手](hands/01.jpg) | ![向后展开的左手](hands/02.jpg) |

## 动作与合成

每一行对应同一个画面时刻。时间码依次表示分钟、秒、帧，帧号从 0 开始，每秒 60 帧。

### 晶台上的转身

| 动作 | 三维原色 | 弱特效 | 成片 |
| --- | --- | --- | --- |
| 屈膝<br>S023<br>01∶38∶06 | ![屈膝 plain](motion/1-1-plain.jpg) | ![屈膝 weak](motion/1-1-weak.jpg) | ![屈膝 full](motion/1-1-full.jpg) |
| 点晶<br>S023<br>01∶39∶06 | ![点晶 plain](motion/1-2-plain.jpg) | ![点晶 weak](motion/1-2-weak.jpg) | ![点晶 full](motion/1-2-full.jpg) |
| 蹬离<br>S023<br>01∶40∶18 | ![蹬离 plain](motion/1-3-plain.jpg) | ![蹬离 weak](motion/1-3-weak.jpg) | ![蹬离 full](motion/1-3-full.jpg) |

### 把直路变成弧线

| 动作 | 三维原色 | 弱特效 | 成片 |
| --- | --- | --- | --- |
| 收腿<br>S017<br>01∶15∶49 | ![收腿 plain](motion/2-1-plain.jpg) | ![收腿 weak](motion/2-1-weak.jpg) | ![收腿 full](motion/2-1-full.jpg) |
| 侧翻<br>S017<br>01∶16∶27 | ![侧翻 plain](motion/2-2-plain.jpg) | ![侧翻 weak](motion/2-2-weak.jpg) | ![侧翻 full](motion/2-2-full.jpg) |
| 冲出<br>S017<br>01∶17∶52 | ![冲出 plain](motion/2-3-plain.jpg) | ![冲出 weak](motion/2-3-weak.jpg) | ![冲出 full](motion/2-3-full.jpg) |

## 模型源文件

模型、材质、绑定及动作由 JavaScript 模块共同生成。原包没有独立的 .blend、.fbx 或 .glb 文件。

| 查看部位 | 对应的工程模块 |
| --- | --- |
| 头部与下颌 | [heads](../../project/projects/arena/scenes/heads.mjs) · [mandible](../../project/projects/arena/scenes/mandible.mjs) · [likeness](../../project/projects/arena/scenes/likeness.mjs) |
| 头发与饰件 | [coiffure](../../project/projects/arena/scenes/coiffure.mjs) · [detail](../../project/projects/arena/scenes/detail.mjs) |
| 手部与身体 | [manus](../../project/projects/arena/scenes/manus.mjs) · [anatomy](../../project/projects/arena/scenes/anatomy.mjs) |
| 服装与鞋履 | [wardrobe](../../project/projects/arena/scenes/wardrobe.mjs) · [couture](../../project/projects/arena/scenes/couture.mjs) · [shoes](../../project/projects/arena/scenes/shoes.mjs) |
| 绑定与动作 | [binding](../../project/projects/arena/scenes/binding.mjs) · [dance](../../project/projects/arena/scenes/dance.mjs) · [flight](../../project/projects/arena/scenes/flight.mjs) |
| 摄影与镜头 | [takes](../../project/projects/arena/scenes/takes.mjs) · [film](../../project/projects/arena/scenes/film.mjs) |

[总览](../../README.md) · [四人建模](../../models/) · [原画](../../artwork/) · [分镜](../../storyboard/) · [完整目录](../../project/)
