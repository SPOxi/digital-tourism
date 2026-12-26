# FUN.INST · 数字旅游 · Digital Journeys

[展站首页](https://spoxi.github.io/digital-tourism/)　[English](https://spoxi.github.io/digital-tourism/?lang=en)　[中文](https://spoxi.github.io/digital-tourism/?lang=zh)　[双语分镜.md](双语分镜.md)

[西湖慢游 · 点诗](https://spoxi.github.io/digital-tourism/?lang=zh#trip/west-lake)　[西湖自动演示](https://spoxi.github.io/digital-tourism/?lang=zh&mode=film#trip/west-lake)　[Interactive](https://spoxi.github.io/digital-tourism/?lang=en#trip/west-lake)　[Watch the film](https://spoxi.github.io/digital-tourism/?lang=en&mode=film#trip/west-lake)

Watch the light come on at West Lake, walk a boardwalk in Yellowstone, or stop above Lake Tahoe. Open the book at top left to read a whole poem on the scene. Close it to resume your journey. At West Lake, tap the pine to go ashore. For a continuous 2 min 24 s screening with timed poetry, select the filmstrip. The lower book opens all fifteen views.

To add a destination, use Node.js 20 or later and the commands below. Edit the new route’s names, artwork, focus point and translation, then run `node tools/build.cjs` and `node tools/test.cjs`. Open `docs/index.html` offline or publish the contents of `docs` as a static site.

在一个地点停下来，再决定要不要靠近。这是一个静态旅行作品集和三景互动模板。打开 [docs/index.html](docs/index.html) 可离线浏览，推荐使用 Chrome 或 Edge。无需安装依赖，也无需启动本地服务器。

| 作品 | 形式 | 交互 |
| --- | --- | --- |
| [杭州西湖 · 一径入湖心](docs/index.html#trip/west-lake) | 2 分 24 秒，随屏幕方向切换横版或竖版 | 互动版在第 94 秒停泊，点树接第 96 秒的靠岸镜头。演示版自动入廊 |
| [黄石国家公园 · 地热之息](docs/index.html#trip/yellowstone) | 三幅原创场景插画 | 从松林远望，点栈道上的木牌，再隔着水汽回看林线 |
| [太浩湖雪场 · 雪线之下](docs/index.html#trip/lake-tahoe) | 三幅原创场景插画 | 缆椅越过雪林，点雪杖，停在能望见湖的林隙 |

西湖用预先渲染的影片做分段互动，不提供自由行走的三维工程。其他两站为静态分镜，暂无音轨和实测地形。地热区的创作参照[美国国家公园管理局的栈道提示](https://www.nps.gov/yell/planyourvisit/safety.htm)。雪场是艺术构景。

## 一景一绝

三站共十五景。默认中文，按「EN」切换英文。中文书法竖排右起，英文用无衬线体横排。每次只显示一种语言。

- **互动**　先看景。点左上角的「诗」读整首，英文版用书本图标。播放中的影片会暂停，再点收起并续播。手动暂停或已停在树前时，收起诗仍停在原处。每次换景先收诗。
- **演示**　西湖下方的胶片按钮可从头播放九幕，穿过湖心树时连续放映。每幕 16 秒，第 0、3、6、9 秒依次起句，每句用 3 秒淡入。四句留到第 14.4 秒，再用 1.6 秒淡出。点下方的圆点图标切回互动。
- **诗卷**　下方的书本打开配图诗卷，左右翻阅。左上角仍能收放整首诗。按 Esc 退出诗卷。

### 编排和时间

在 `docs/tour.js` 的 `placement` 选择左右留白，`project` 按播放器时间同步逐句显隐。片长和停泊点在 `routes/west-lake.json`，诗句和起点在 `docs/verses.js`。在 `docs/site.css` 调整墨色、局部柔光和取景。横屏题在偏左或偏右的上方，竖屏居中。系统开启减少动态效果时，演示片等候手动播放，题诗直接显示全首。

中文书法使用随站附带的 [Ma Shan Zheng](https://github.com/google/fonts/tree/main/ofl/mashanzheng)，请保留[字体授权文件](docs/OFL.txt)。

## 加入第四站

需要 Node.js 20 或更高版本。在本仓库根目录运行下列命令。可先读[创作提示词.md](创作提示词.md)写一版分镜。

```sh
node tools/new.cjs mount-rainier "雷尼尔山" "Mount Rainier"
node tools/test.cjs
```

新站直接出现在目录末尾。打开 `docs/index.html#trip/mount-rainier`，也可在目录里点它。命令会拒绝重复标识。按下列顺序把草图改成自己的作品。

1. 改 `routes/mount-rainier.json`。保留文件名和 `id` 一致。调整显示顺序、中文名、英文名、标题、短句和作品说明。
2. 替换 `names` 与 `captions` 的三景文字。将 `action` 改为合适的操作。第二景中可点击物体的位置写在 `focus`，数值是从图像左上角计算的横向、纵向百分比。
3. 在 `translation` 中填写英文站名、标题、引言、说明、按钮、三景名称与图片说明。`poems` 每项依次为画面序号或起始秒数、中文标题、英文标题、中文五言四句、英文四行。中文用全角标点收句，英文用 ` / ` 分行。三幅图从 0 编到 2，影片从 0 秒开始递增。前三站的双语稿集中在 `docs/verses.js`，按站点 id 优先读取。
4. 插画模式可复制 `art/sketch.cjs` 到 `art/mount-rainier.cjs`，将配置的 `art` 设为 `mount-rainier`。绘制函数接收 0、1、2 并返回 1600 × 900 的 SVG。替换函数内容后重新构建。保持主体在中部，竖屏会裁切两侧。
5. 自带图片时，去掉 `art`，将三幅 16:9 图片放入 `docs/media`，使用小写英文、数字和连字符命名。用 `shots` 依次列出三个文件名，再指定 `cover` 封面。移走该站不再使用的三张自动草图，以免发布多余文件。
6. 影片模式参考 `routes/west-lake.json`。加入横屏与竖屏 H.264 MP4，提供秒数相同的停留、续播和片长参数及竖屏焦点。另保留三幅静帧，在视频加载失败时接替播放。
7. 每次修改后运行 `node tools/build.cjs` 和 `node tools/test.cjs`。查看入口，走完等待、点击、重游与返回。新站分镜只需配置，需自由移动时另做空间模型和渲染。

## 文件与发布

- `routes/` 是分站配置，`art/` 是插画程序，`tools/` 用于构建和测试。
- `docs/` 是完整静态站。生成的 `journeys.js` 和插画与源码一同提交，访客无需构建。使用相对链接，支持 GitHub Pages 的项目子路径。
- 在仓库的 Settings → Pages 选择 Deploy from a branch，选 `main` 与 `/docs`，保存后在 Pages 查看实际网址。[GitHub 官方指引](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- 本仓库只包含公开站点与通用制作模板。影片、静帧与插画供本作品展示。公开展示不自动授予第三方转载、再发行或商用授权。
