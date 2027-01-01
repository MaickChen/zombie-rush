# 尸潮倍增：破晓防线 (Zombie Rush)

基于 Three.js 的竖屏末日卡通 3D 射击网页游戏 Demo，角色使用带骨骼动画的 GLB 模型，共 3 关。

在线游玩：https://rush.maick.top

## 玩法与操作

- 触屏或鼠标左右拖动，或使用方向键 ← → / A、D 移动小队；小队自动开火。
- 击碎补给箱获得新武器，射击数字门扩充队伍、提升火力，突破尸潮并击败首领。

## 本地运行

无需构建：

```bash
python3 -m http.server 8080
```

打开 http://localhost:8080 即可游玩。

## 第三方资源

- Three.js：MIT 许可证，见 `vendor/three.min.js`。
- 僵尸模型：Vuena - Blocky Characters Pack，CC0。
