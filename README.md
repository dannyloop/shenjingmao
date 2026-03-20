# 围住神经猫 - Phaser 3 复刻版

> 经典 HTML5 小游戏「围住神经猫」的 Phaser 3 重写版，用于**学习游戏制作流程**和**理解游戏 AI 寻路算法**。

## 游戏玩法

在 9×9 的六边形网格上，通过点击放置路障来围住神经猫。猫每回合会朝最优方向移动一步，如果猫到达边界则逃脱成功（玩家失败），如果猫被完全围住则玩家胜利。

## 学习要点

### 游戏制作

- **场景管理**：预加载（PreloadScene）→ 开始画面（StartScene）→ 游戏主逻辑（PlayScene），展示了典型的游戏场景切换模式
- **精灵动画**：通过 spritesheet 实现猫的待机和被围住两种动画状态
- **响应式适配**：使用 `Phaser.Scale.FIT` + `CENTER_BOTH` 实现 PC / 手机自适应，设计尺寸 480×800
- **音效系统**：点击、胜利、失败三种音效的加载与播放
- **零构建架构**：无需 Node.js / npm / 打包工具，一个 `<script>` 标签引入 Phaser 即可运行，适合快速学习

### 算法

- **六边形网格坐标系**：奇偶行交错（offset coordinates），邻居计算需区分奇偶行（见 `getNeighbor`）
- **贪心寻路算法**：猫在 6 个方向上计算可达性（`getAccessibility`），优先选择距离边界最近且未被封堵的方向
- **BFS 可达性检测**：`canExit` 使用广度优先搜索判断猫是否还有路径可以到达边界，用于触发"被围住"动画状态
- **可达性评估函数**：`blocked ? -1/distance : 1/distance`，正值表示可通行（越近越优），负值表示被封堵（越远越优），简洁地统一了两种情况的优先级排序

## 项目结构

```
phaser-version/
├── index.html        # 入口页面
├── phaser.min.js     # Phaser 3.60.0（本地离线）
├── game.js           # 全部游戏逻辑（~430 行）
├── assets/           # 图片与音效资源
│   ├── bg.jpg        # 背景图
│   ├── btn_start.png # 开始按钮
│   ├── pot1.png      # 可点击圆点
│   ├── pot2.png      # 已封堵圆点
│   ├── stay.png      # 猫待机动画帧
│   ├── weizhu.png    # 猫被围住动画帧
│   ├── victory.png   # 胜利弹窗背景
│   ├── failed.png    # 失败弹窗背景
│   ├── replay.png    # 再来一次按钮
│   ├── txt.png       # 标题文字
│   ├── set.mp3       # 点击音效
│   ├── victory_sound.mp3
│   └── fail_sound.mp3
└── README.md
```

## 如何运行

完全离线可用，无需安装任何依赖。

**方式一：直接打开**

双击 `index.html`（部分浏览器可能因本地文件安全策略限制资源加载）。

**方式二：本地服务器（推荐）**

```bash
# Python
python3 -m http.server 8080

# 或 Node.js
npx serve .
```

浏览器打开 `http://localhost:8080` 即可。

## 技术栈

| 项目 | 说明 |
|------|------|
| 引擎 | Phaser 3.60.0 |
| 语言 | 原生 JavaScript（ES5，无需编译） |
| 构建 | 无（零构建） |
| 总大小 | ~1.6 MB（含 Phaser 库） |

## 参考资料

- 博客教程：[用HTML5实现围住神经猫游戏](https://www.cnblogs.com/SheilaSun/p/4747484.html)
- 原版源码：[sheila1227/HTML5-GAME-shenjingcat](https://github.com/sheila1227/HTML5-GAME-shenjingcat)

## 致谢

原版游戏基于 Egret 2.0 引擎开发（by [SheilaSun](https://github.com/sheila1227)），本项目为 Phaser 3 学习用途的复刻重写。
