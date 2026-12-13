# 厦门外国语学校 · 海沧校区

[全景漫游](https://yangnorman.github.io/xmfls-model-viewer/) · [三维模型](https://yangnorman.github.io/xmfls-model-viewer/#m/overview) · [版本对照](https://yangnorman.github.io/xmfls-model-viewer/#compare/eastcourt/origin/city) · [六版对照图](coast/history/XMFLS-six-editions.jpg)

这是个人制作的数字校园。建筑、陈设与街区依据公开地图、照片和影像推定，部分尺寸与位置经过艺术处理。

### 全景漫游

在画面上拖动环视，滚轮或双指缩放。通过画面圆点或底部列表切换地点。15 个位置均由 Blender 渲染，浏览器按屏幕尺寸和图形能力选择分辨率。可直接到达[主校门](https://yangnorman.github.io/xmfls-model-viewer/#p/gate)、[主席台](https://yangnorman.github.io/xmfls-model-viewer/#p/arch)、[体育馆西南角](https://yangnorman.github.io/xmfls-model-viewer/#p/gold)、[日光教室](https://yangnorman.github.io/xmfls-model-viewer/#p/class)、[南翼晚廊](https://yangnorman.github.io/xmfls-model-viewer/#p/corridor)和[星灯教室](https://yangnorman.github.io/xmfls-model-viewer/#p/star)。

### 三维模型

旋转、平移和缩放可自由探索建筑。右上角的说明按钮提供亮度、自动旋转、保存画面和下载功能。旧地点链接及 `studio/`、`study/` 入口继续可用。

[网页版模型](coast/haicang.glb)来自完整校区和《海风起》修订场景。保留了行政楼对面的教学楼室内、校门与广场、主席台和体育馆。教室的楼层与陈设是取景设定。网页压缩了几何和材质，绿化使用简化树冠，校外街区在全景中呈现。独立的影片陈设、公开课室与庭园小景保留在三维目录。竹园和雕塑的确切位置未核实。

### 版本对照

选取 2026 年 10 月到 12 月的六份校园模型，在同一组相机和日光下重新渲染。通过两侧的版本菜单和中央分界线查看变化。日期对应建模阶段。下载总图收录五个固定角度及《海风起》的五张选帧，网页另有校训墙机位。

## 来源与许可

- 地图数据：© OpenStreetMap contributors，ODbL，https://www.openstreetmap.org/copyright 。对应的坐标与建筑轮廓提取文件位于 `map/haicang-layout-local.json`，沿用 ODbL。
- 渲染环境光与部分材质：Poly Haven，CC0，https://polyhaven.com/ 。早期展厅的环境光是 [Kloofendal 48d Partly Cloudy Pure Sky](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) 的缩小副本。
- 早期展厅另使用 Google `<model-viewer>` 4.4.0，Apache-2.0。随附版本在 GLTFLoader 建立 GPU 实例时传递原始图元的关联信息，供材质查询使用。第三方声明见 vendor/model-viewer-LICENSE.txt。
- Draco 1.5.6：Apache-2.0，详见 vendor/draco/LICENSE.txt。
- 星夜教室的喷绘参照梵高《星月夜》的公版复制图，按影片重新估计裁切与印色。[复制图来源与许可](https://commons.wikimedia.org/wiki/File:Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg)
- 本项目不声明拥有学校名称、标识或第三方照片的权利。原始实拍照片和含实拍的 PDF 不包含在此公开仓库中。

公开展示不意味着所有内容都获授任意再分发许可；引用地图和第三方组件时须遵守对应条款。

- 三维查看使用 Three.js 和 meshoptimizer，见[组件声明](coast/credits.txt)。打开 GLB 需支持 `EXT_meshopt_compression` 与 `KHR_mesh_quantization`。用静态 HTTP 服务托管本目录即可预览。
