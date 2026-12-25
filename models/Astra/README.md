# GPT Astra

[总览](../../README.md) · [四人建模](../../models/) · [原画](../../artwork/) · [分镜](../../storyboard/) · [完整目录](../../project/)

在对手停笔的瞬间，她第一个看懂了空白。

[参考立绘](reference.png) · [三维转面](views/) · [五官与表情](face/) · [双手](hands/) · [动作序列](motion/) · [对应源码](../../project/projects/arena/scenes/)

![GPT Astra 原设与原姿势定妆](comparison.jpg)

## 六个视角

| 左侧 | 左前方 | 正面 |
| --- | --- | --- |
| ![左侧](views/01.jpg) | ![左前方](views/02.jpg) | ![正面](views/03.jpg) |

| 右前方 | 右侧 | 背面 |
| --- | --- | --- |
| ![右前方](views/04.jpg) | ![右侧](views/05.jpg) | ![背面](views/06.jpg) |

## 五官与表情

| 正面 | 转面 | 侧面 | 微笑 |
| --- | --- | --- | --- |
| ![正面](face/01.jpg) | ![转面](face/02.jpg) | ![侧面](face/03.jpg) | ![微笑](face/04.jpg) |

## 手部姿势

| 摊开的右掌 | 轻靠脸颊的左手 |
| --- | --- |
| ![摊开的右掌](hands/01.jpg) | ![轻靠脸颊的左手](hands/02.jpg) |

## 动作与合成

每一行对应同一个画面时刻。时间码依次表示分钟、秒、帧，帧号从 0 开始，每秒 60 帧。

### 弯过星井的纸鹤

| 动作 | 三维原色 | 弱特效 | 成片 |
| --- | --- | --- | --- |
| 引鹤<br>S028<br>01∶58∶31 | ![引鹤 plain](motion/1-1-plain.jpg) | ![引鹤 weak](motion/1-1-weak.jpg) | ![引鹤 full](motion/1-1-full.jpg) |
| 回身<br>S028<br>01∶59∶16 | ![回身 plain](motion/1-2-plain.jpg) | ![回身 weak](motion/1-2-weak.jpg) | ![回身 full](motion/1-2-full.jpg) |
| 收拢<br>S028<br>02∶00∶15 | ![收拢 plain](motion/1-3-plain.jpg) | ![收拢 weak](motion/1-3-weak.jpg) | ![收拢 full](motion/1-3-full.jpg) |

### 两个人的回答

| 动作 | 三维原色 | 弱特效 | 成片 |
| --- | --- | --- | --- |
| 靠近<br>S044<br>03∶10∶30 | ![靠近 plain](motion/2-1-plain.jpg) | ![靠近 weak](motion/2-1-weak.jpg) | ![靠近 full](motion/2-1-full.jpg) |
| 相触<br>S044<br>03∶11∶15 | ![相触 plain](motion/2-2-plain.jpg) | ![相触 weak](motion/2-2-weak.jpg) | ![相触 full](motion/2-2-full.jpg) |
| 交换<br>S044<br>03∶12∶23 | ![交换 plain](motion/2-3-plain.jpg) | ![交换 weak](motion/2-3-weak.jpg) | ![交换 full](motion/2-3-full.jpg) |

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
