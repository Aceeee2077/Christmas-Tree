# 粒子圣诞树 · Christmas Tree

一个单文件互动网页。金色星星沿螺旋轨迹升起，洒下粒子绘成立体圣诞树。针叶枝条、金属挂球和树下的阴影会随视角呈现不同的层次。夜空中有动态极光、飘雪和半透明滚动代码，右上角的音乐按钮可播放《Jingle Bells》。

## 运行

下载 [粒子圣诞树.html](./粒子圣诞树.html)，用支持 WebGL 的浏览器打开即可。动画和音乐可离线运行，无需安装依赖或构建。手势控制需要摄像头权限，并在启用时联网加载识别资源。

## 在手机上打开

让电脑和手机连接同一个 Wi‑Fi。在项目目录运行 `node serve.cjs`，用手机浏览器打开终端显示的地址。保持终端运行，结束时按 `Ctrl+C`。点右上角音符播放音乐，拖动旋转，双指缩放，轻点树身可触发爆散。

局域网入口使用 HTTP。摄像头手势控制需要通过 HTTPS 打开网页，拖动、缩放和音乐可以直接使用。

## 操作

| 功能 | 操作 |
| --- | --- |
| 旋转与缩放 | 横向拖动绕树旋转，纵向拖动调整俯仰。滚轮或双指捏合缩放。键盘可用方向键和 `+` / `-`。 |
| 粒子爆散 | 点击树身，或聚焦画布后按空格。 |
| 背景音乐 | 点击右上角的音符循环播放《Jingle Bells》，再点可暂停或继续。 |
| 手势控制 | 启用后左右移动手掌旋转，张开手掌让粒子散开，握拳后收拢。摄像头画面在浏览器本地处理。 |
| 场景设置 | 切换树冠配色或圣诞老人跟随模式，开关自动旋转、飘雪、柔光和背景动效。 |

## 开源依赖与致谢

| 项目 | 用途 | 上游许可证 |
| --- | --- | --- |
| [Three.js r160](https://github.com/mrdoob/three.js/tree/r160) | 3D 粒子和 WebGL 渲染。库与许可证声明均内嵌于 HTML。 | [MIT](https://github.com/mrdoob/three.js/blob/r160/LICENSE) |
| [MediaPipe Hands 0.4.1675469240](https://www.npmjs.com/package/@mediapipe/hands/v/0.4.1675469240) | 摄像头手部追踪，由浏览器通过 jsDelivr 按需加载。 | [Apache-2.0](https://github.com/google-ai-edge/mediapipe/blob/master/LICENSE) |

## 曲目来源

音乐使用 Web Audio API 在浏览器中实时合成，以音乐盒音色演奏 James Lord Pierpont 的《Jingle Bells》。[美国国会图书馆馆藏乐谱](https://www.loc.gov/item/2023812429/)
