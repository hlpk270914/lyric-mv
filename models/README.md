# 四人建模

[总览](../README.md) · [四人建模](../models/) · [原画](../artwork/) · [分镜](../storyboard/) · [完整目录](../project/)

本片的三维角色由场景代码构建。这里保留原设、六向定妆、面部和手部特写，以及同一帧的三维原色、弱特效和最终画面。点任意图片可看大图。

## [Gemini Carbon](Carbon/)

先给妹妹留一条归路，又回到星井接住对手。

![Gemini Carbon](Carbon/comparison.jpg)

## [Gemini Neon](Neon/)

抢先碰到星门，赢来一颗星，又让它飞进四人的轨迹。

![Gemini Neon](Neon/comparison.jpg)

## [Claude Fable](Fable/)

她试着把光折进书页，最后决定留下一笔。

![Claude Fable](Fable/comparison.jpg)

## [GPT Astra](Astra/)

在对手停笔的瞬间，她第一个看懂了空白。

![GPT Astra](Astra/comparison.jpg)

## 源码速查

| 查看部位 | 对应的工程模块 |
| --- | --- |
| 头部与下颌 | [heads](../project/projects/arena/scenes/heads.mjs) · [mandible](../project/projects/arena/scenes/mandible.mjs) · [likeness](../project/projects/arena/scenes/likeness.mjs) |
| 头发与饰件 | [coiffure](../project/projects/arena/scenes/coiffure.mjs) · [detail](../project/projects/arena/scenes/detail.mjs) |
| 手部与身体 | [manus](../project/projects/arena/scenes/manus.mjs) · [anatomy](../project/projects/arena/scenes/anatomy.mjs) |
| 服装与鞋履 | [wardrobe](../project/projects/arena/scenes/wardrobe.mjs) · [couture](../project/projects/arena/scenes/couture.mjs) · [shoes](../project/projects/arena/scenes/shoes.mjs) |
| 绑定与动作 | [binding](../project/projects/arena/scenes/binding.mjs) · [dance](../project/projects/arena/scenes/dance.mjs) · [flight](../project/projects/arena/scenes/flight.mjs) |
| 摄影与镜头 | [takes](../project/projects/arena/scenes/takes.mjs) · [film](../project/projects/arena/scenes/film.mjs) |
