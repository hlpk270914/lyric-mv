# Claude Fable

[总览](../../README.md) · [四人建模](../../models/) · [原画](../../artwork/) · [分镜](../../storyboard/) · [完整目录](../../project/)

她试着把光折进书页，最后决定留下一笔。

[参考立绘](reference.png) · [三维转面](views/) · [五官与表情](face/) · [双手](hands/) · [动作序列](motion/) · [对应源码](../../project/projects/arena/scenes/)

![Claude Fable 原设与原姿势定妆](comparison.jpg)

## 六个视角

| 左侧 | 左前方 | 正面 |
| --- | --- | --- |
| ![左侧](views/01.jpg) | ![左前方](views/02.jpg) | ![正面](views/03.jpg) |

| 右前方 | 右侧 | 背面 |
| --- | --- | --- |
| ![右前方](views/04.jpg) | ![右侧](views/05.jpg) | ![背面](views/06.jpg) |

## 五官与表情

| 正面 | 转面 | 侧面 | 闭目 |
| --- | --- | --- | --- |
| ![正面](face/01.jpg) | ![转面](face/02.jpg) | ![侧面](face/03.jpg) | ![闭目](face/04.jpg) |

## 手部姿势

| 书脊下的右手 | 纸鹤下的左手 |
| --- | --- |
| ![书脊下的右手](hands/01.jpg) | ![纸鹤下的左手](hands/02.jpg) |

## 动作与合成

每一行对应同一个画面时刻。时间码依次表示分钟、秒、帧，帧号从 0 开始，每秒 60 帧。

### 从书页飞出的金线

| 动作 | 三维原色 | 弱特效 | 成片 |
| --- | --- | --- | --- |
| 落笔<br>S011<br>00∶50∶31 | ![落笔 plain](motion/1-1-plain.jpg) | ![落笔 weak](motion/1-1-weak.jpg) | ![落笔 full](motion/1-1-full.jpg) |
| 提腕<br>S011<br>00∶52∶04 | ![提腕 plain](motion/1-2-plain.jpg) | ![提腕 weak](motion/1-2-weak.jpg) | ![提腕 full](motion/1-2-full.jpg) |
| 扬笔<br>S011<br>00∶53∶38 | ![扬笔 plain](motion/1-3-plain.jpg) | ![扬笔 weak](motion/1-3-weak.jpg) | ![扬笔 full](motion/1-3-full.jpg) |

### 没有写完的那一笔

| 动作 | 三维原色 | 弱特效 | 成片 |
| --- | --- | --- | --- |
| 放手<br>S039<br>02∶43∶57 | ![放手 plain](motion/2-1-plain.jpg) | ![放手 weak](motion/2-1-weak.jpg) | ![放手 full](motion/2-1-full.jpg) |
| 起笔<br>S039<br>02∶44∶53 | ![起笔 plain](motion/2-2-plain.jpg) | ![起笔 weak](motion/2-2-weak.jpg) | ![起笔 full](motion/2-2-full.jpg) |
| 留白<br>S039<br>02∶45∶56 | ![留白 plain](motion/2-3-plain.jpg) | ![留白 weak](motion/2-3-weak.jpg) | ![留白 full](motion/2-3-full.jpg) |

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
