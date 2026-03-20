// 神经猫 - Phaser 3 重写版 (复刻原版)
// 原版设计尺寸: 480x800

var DESIGN_W = 480;
var DESIGN_H = 800;
var ROWS = 9;
var COLS = 9;
var DEFAULT_BLOCKED = 15;
var CIRCLE_MARGIN = 4;

var Direction = { LEFT: 0, TOP_LEFT: 1, TOP_RIGHT: 2, RIGHT: 3, BOTTOM_RIGHT: 4, BOTTOM_LEFT: 5 };
var CircleStatus = { AVAILABLE: 0, BLOCKED: 1, CAT: 2 };
var GameResult = { WIN: 0, FAIL: 1 };

// ======================== 预加载场景 ========================
var PreloadScene = new Phaser.Class({
    Extends: Phaser.Scene,
    initialize: function () {
        Phaser.Scene.call(this, 'PreloadScene');
    },

    preload: function () {
        var w = this.scale.width;
        var h = this.scale.height;

        // 加载进度文字
        var loadingText = this.add.text(w / 2, h / 2, 'Loading...0%', {
            fontSize: '24px', fontFamily: 'Arial, "Microsoft YaHei"', color: '#ffffff'
        }).setOrigin(0.5);

        this.load.on('progress', function (value) {
            loadingText.setText('Loading...' + Math.floor(value * 100) + '%');
        });

        // 加载资源
        this.load.image('bg', 'assets/bg.jpg');
        this.load.image('pot1', 'assets/pot1.png');
        this.load.image('pot2', 'assets/pot2.png');
        this.load.image('btn_start', 'assets/btn_start.png');
        this.load.image('victory_bg', 'assets/victory.png');
        this.load.image('failed_bg', 'assets/failed.png');
        this.load.image('replay_btn', 'assets/replay.png');
        this.load.image('txt', 'assets/txt.png');

        // 猫的精灵表
        this.load.spritesheet('stay', 'assets/stay.png', { frameWidth: 61, frameHeight: 93 });
        this.load.spritesheet('weizhu', 'assets/weizhu.png', { frameWidth: 64, frameHeight: 91 });

        // 音效
        this.load.audio('set_sound', 'assets/set.mp3');
        this.load.audio('victory_sound', 'assets/victory_sound.mp3');
        this.load.audio('fail_sound', 'assets/fail_sound.mp3');
    },

    create: function () {
        // 创建猫动画
        this.anims.create({
            key: 'cat_stay',
            frames: this.anims.generateFrameNumbers('stay', { start: 0, end: 15 }),
            frameRate: 20,
            repeat: -1
        });
        this.anims.create({
            key: 'cat_weizhu',
            frames: this.anims.generateFrameNumbers('weizhu', { start: 0, end: 14 }),
            frameRate: 20,
            repeat: -1
        });

        this.scene.start('StartScene');
    }
});

// ======================== 开始场景 ========================
var StartScene = new Phaser.Class({
    Extends: Phaser.Scene,
    initialize: function () {
        Phaser.Scene.call(this, 'StartScene');
    },

    create: function () {
        var w = this.scale.width;
        var h = this.scale.height;

        // 背景图铺满
        var bg = this.add.image(w / 2, h / 2, 'bg');
        bg.setDisplaySize(w, h);

        // 开始按钮居中
        var btn = this.add.image(w / 2, h / 2, 'btn_start').setInteractive({ useHandCursor: true });

        btn.on('pointerdown', function () {
            this.scene.start('PlayScene');
        }, this);
    }
});

// ======================== 游戏主场景 ========================
var PlayScene = new Phaser.Class({
    Extends: Phaser.Scene,
    initialize: function () {
        Phaser.Scene.call(this, 'PlayScene');
    },

    create: function () {
        var w = this.scale.width;
        var h = this.scale.height;

        // 背景
        var bg = this.add.image(w / 2, h / 2, 'bg');
        bg.setDisplaySize(w, h);

        this.stageW = w;
        this.stageH = h;
        this.step = 0;
        this.isGameOver = false;
        this.isCatSurrounded = false;
        this.circleSize = w / (COLS + 1) - CIRCLE_MARGIN;
        this.gridOffsetY = h * 0.35;

        // 容器用于放置网格和猫
        this.gridContainer = this.add.container(0, 0);

        this.createGrid();
        this.createRandomBlocks();
        this.setCatPosition(Math.floor(COLS / 2), Math.floor(ROWS / 2));
        this.drawGrid();

        // 点击音效
        this.setSound = this.sound.add('set_sound');
    },

    createGrid: function () {
        this.grid = [];
        for (var r = 0; r < ROWS; r++) {
            var row = [];
            for (var c = 0; c < COLS; c++) {
                row.push({ cx: c, cy: r, status: CircleStatus.AVAILABLE });
            }
            this.grid.push(row);
        }
    },

    createRandomBlocks: function () {
        var count = 0;
        var centerX = Math.floor(COLS / 2);
        var centerY = Math.floor(ROWS / 2);
        while (count < DEFAULT_BLOCKED) {
            var r = Math.floor(Math.random() * ROWS);
            var c = Math.floor(Math.random() * COLS);
            if (this.grid[r][c].status === CircleStatus.AVAILABLE && !(c === centerX && r === centerY)) {
                this.grid[r][c].status = CircleStatus.BLOCKED;
                count++;
            }
        }
    },

    getScreenPos: function (cx, cy) {
        var offsetX = (cy % 2 !== 0) ? this.circleSize / 2 : 0;
        // 计算网格总宽度，使其居中
        var gridW = COLS * (this.circleSize + CIRCLE_MARGIN);
        var startX = (this.stageW - gridW) / 2;
        var x = startX + offsetX + cx * (this.circleSize + CIRCLE_MARGIN) + this.circleSize / 2;
        var y = this.gridOffsetY + cy * this.circleSize + this.circleSize / 2;
        return { x: x, y: y };
    },

    drawGrid: function () {
        // 清除旧元素
        this.gridContainer.removeAll(true);

        for (var r = 0; r < ROWS; r++) {
            for (var c = 0; c < COLS; c++) {
                var cell = this.grid[r][c];
                var pos = this.getScreenPos(c, r);
                var imgKey = (cell.status === CircleStatus.BLOCKED) ? 'pot2' : 'pot1';
                var circle = this.add.image(pos.x, pos.y, imgKey);
                circle.setDisplaySize(this.circleSize, this.circleSize);
                this.gridContainer.add(circle);

                // 可点击的圆圈
                if (cell.status === CircleStatus.AVAILABLE) {
                    circle.setInteractive({ useHandCursor: true });
                    circle.on('pointerdown', this.onCircleClick.bind(this, c, r));
                }
            }
        }

        // 画猫
        this.drawCat();
    },

    drawCat: function () {
        if (!this.catPos) return;
        var pos = this.getScreenPos(this.catPos.cx, this.catPos.cy);

        // 移除旧的猫精灵
        if (this.catSprite) {
            this.catSprite.destroy();
            this.catSprite = null;
        }

        var animKey = this.isCatSurrounded ? 'cat_weizhu' : 'cat_stay';
        var texKey = this.isCatSurrounded ? 'weizhu' : 'stay';
        this.catSprite = this.add.sprite(pos.x, pos.y - this.circleSize * 0.75, texKey);
        this.catSprite.play(animKey);
        this.gridContainer.add(this.catSprite);
    },

    setCatPosition: function (cx, cy) {
        if (this.catPos) {
            this.grid[this.catPos.cy][this.catPos.cx].status = CircleStatus.AVAILABLE;
        }
        this.catPos = { cx: cx, cy: cy };
        this.grid[cy][cx].status = CircleStatus.CAT;
    },

    onCircleClick: function (cx, cy) {
        if (this.isGameOver) return;
        var cell = this.grid[cy][cx];
        if (cell.status !== CircleStatus.AVAILABLE) return;

        // 播放音效
        this.setSound.play();

        // 设置路障
        cell.status = CircleStatus.BLOCKED;
        this.step++;

        // 检查猫是否已在边界
        if (this.isAtEdge(this.catPos.cx, this.catPos.cy)) {
            this.endGame(GameResult.FAIL);
            return;
        }

        // 猫移动
        this.moveCat();
    },

    moveCat: function () {
        var maxVal = -999;
        var bestDir = Direction.LEFT;

        for (var d = Direction.LEFT; d <= Direction.BOTTOM_LEFT; d++) {
            var accessibility = this.getAccessibility(this.catPos, d);
            if (accessibility > maxVal) {
                maxVal = accessibility;
                bestDir = d;
            }
        }

        if (maxVal <= -1) {
            this.endGame(GameResult.WIN);
            return;
        }

        // 移动猫
        var neighbor = this.getNeighbor(this.catPos, bestDir);
        this.setCatPosition(neighbor.cx, neighbor.cy);

        // 检查是否被围住
        if (!this.isCatSurrounded && !this.canExit(this.catPos)) {
            this.isCatSurrounded = true;
        }

        // 检查猫到达边界
        if (this.isAtEdge(this.catPos.cx, this.catPos.cy)) {
            this.endGame(GameResult.FAIL);
            return;
        }

        this.drawGrid();
    },

    getAccessibility: function (pos, direction) {
        var current = pos;
        var distance = 0;
        var blocked = true;

        while (true) {
            distance++;
            var next = this.getNeighbor(current, direction);
            if (!next || this.grid[next.cy][next.cx].status === CircleStatus.BLOCKED) {
                blocked = true;
                break;
            } else if (this.isAtEdge(next.cx, next.cy)) {
                blocked = false;
                break;
            }
            current = next;
        }

        if (distance === 0) return -1;
        return blocked ? (-1) / distance : 1 / distance;
    },

    getNeighbor: function (pos, direction) {
        var cx = pos.cx, cy = pos.cy;
        var even = cy % 2 === 0;
        var nx, ny;

        switch (direction) {
            case Direction.LEFT:      nx = cx - 1; ny = cy; break;
            case Direction.RIGHT:     nx = cx + 1; ny = cy; break;
            case Direction.TOP_LEFT:     nx = even ? cx - 1 : cx; ny = cy - 1; break;
            case Direction.TOP_RIGHT:    nx = even ? cx : cx + 1; ny = cy - 1; break;
            case Direction.BOTTOM_LEFT:  nx = even ? cx - 1 : cx; ny = cy + 1; break;
            case Direction.BOTTOM_RIGHT: nx = even ? cx : cx + 1; ny = cy + 1; break;
            default: return null;
        }

        if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) return null;
        return { cx: nx, cy: ny };
    },

    isAtEdge: function (cx, cy) {
        return cx === 0 || cy === 0 || cx === COLS - 1 || cy === ROWS - 1;
    },

    canExit: function (pos) {
        var visited = {};
        var queue = [pos];
        var key = function (p) { return p.cy * COLS + p.cx; };
        visited[key(pos)] = true;

        while (queue.length > 0) {
            var current = queue.shift();
            if (this.grid[current.cy][current.cx].status !== CircleStatus.BLOCKED && this.isAtEdge(current.cx, current.cy)) {
                return true;
            }
            for (var d = Direction.LEFT; d <= Direction.BOTTOM_LEFT; d++) {
                var nb = this.getNeighbor(current, d);
                if (!nb) continue;
                var k = key(nb);
                if (visited[k]) continue;
                visited[k] = true;
                if (this.grid[nb.cy][nb.cx].status === CircleStatus.BLOCKED) continue;
                queue.push(nb);
            }
        }
        return false;
    },

    endGame: function (result) {
        this.isGameOver = true;
        this.drawGrid();

        var w = this.stageW;
        var h = this.stageH;
        var self = this;

        // 半透明遮罩
        var overlay = this.add.graphics();
        overlay.fillStyle(0x000000, 0.5);
        overlay.fillRect(0, 0, w, h);
        overlay.setInteractive(new Phaser.Geom.Rectangle(0, 0, w, h), Phaser.Geom.Rectangle.Contains);

        // 音效
        if (result === GameResult.WIN) {
            this.sound.play('victory_sound');
        } else {
            this.sound.play('fail_sound');
        }

        // 结果图片
        var bgKey = (result === GameResult.FAIL) ? 'failed_bg' : 'victory_bg';
        var resultBg = this.add.image(0, 0, bgKey);

        // 再来一次按钮
        var replayBtn = this.add.image(0, 0, 'replay_btn').setInteractive({ useHandCursor: true });

        // 布局：图片和按钮垂直居中
        var gap = 30;
        var totalH = resultBg.height + replayBtn.height + gap;
        var startY = (h - totalH) / 2;

        resultBg.setPosition(w / 2, startY + resultBg.height / 2);
        replayBtn.setPosition(w / 2, startY + resultBg.height + gap + replayBtn.height / 2);

        // 文字
        var line1, line2;
        if (result === GameResult.FAIL) {
            line1 = this.add.text(w / 2, 0, '你没有抓住神!经!猫!', {
                fontSize: '22px', fontFamily: 'Arial, "Microsoft YaHei"',
                color: '#ff0000', fontStyle: 'bold'
            }).setOrigin(0.5);
            line2 = this.add.text(w / 2, 0, '精神病院长又发神经病了!', {
                fontSize: '24px', fontFamily: '"Microsoft YaHei", "PingFang SC", "Heiti SC", sans-serif',
                color: '#ffffff', fontStyle: 'bold',
                stroke: '#000000', strokeThickness: 5
            }).setOrigin(0.5);
        } else {
            line1 = this.add.text(w / 2, 0, '你花了' + this.step + '步抓住了神经猫', {
                fontSize: '22px', fontFamily: 'Arial, "Microsoft YaHei"',
                color: '#ff0000', fontStyle: 'bold'
            }).setOrigin(0.5);
            var rank = Math.ceil(this.step + 1000 * Math.random());
            line2 = this.add.text(w / 2, 0, '神经全国排名' + rank + '位', {
                fontSize: '24px', fontFamily: '"Microsoft YaHei", "PingFang SC", "Heiti SC", sans-serif',
                color: '#ffffff', fontStyle: 'bold',
                stroke: '#000000', strokeThickness: 5
            }).setOrigin(0.5);
        }

        // 文字放在结果图片中间
        var bgCenterY = resultBg.y;
        line1.setPosition(w / 2, bgCenterY - 10);
        line2.setPosition(w / 2, bgCenterY + 40);

        replayBtn.on('pointerdown', function () {
            self.scene.restart();
        });
    }
});

// ======================== Phaser 配置 ========================
var config = {
    type: Phaser.AUTO,
    width: DESIGN_W,
    height: DESIGN_H,
    backgroundColor: '#3a3a3c',
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    scene: [PreloadScene, StartScene, PlayScene]
};

var game = new Phaser.Game(config);
