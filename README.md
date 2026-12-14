# 厦门外国语学校 · 海沧校区

[全景漫游](https://yangnorman.github.io/xmfls-model-viewer/) · [三维模型](https://yangnorman.github.io/xmfls-model-viewer/#m/overview) · [版本对照](https://yangnorman.github.io/xmfls-model-viewer/#compare/eastcourt/origin/city) · [六版对照图](coast/history/XMFLS-six-editions.jpg)

这是个人制作的数字校园。建筑、陈设与街区依据公开地图、照片和影像推定，部分尺寸与位置经过艺术处理。

### 全景漫游

从教学广场出发，拖动画面环视，滚轮或双指缩放。点击画面上的圆点或打开地点目录，前往[孔子园](https://yangnorman.github.io/xmfls-model-viewer/#p/sage)、[钟楼](https://yangnorman.github.io/xmfls-model-viewer/#p/clocktower)、[教室门前](https://yangnorman.github.io/xmfls-model-viewer/#p/balcony)、[主席台前](https://yangnorman.github.io/xmfls-model-viewer/#p/grandstand)、[体育馆西南角](https://yangnorman.github.io/xmfls-model-viewer/#p/gold)或[星灯窗前](https://yangnorman.github.io/xmfls-model-viewer/#p/lantern)。

36 处全景均由 Blender 在不同位置渲染。网页先显示小图，再按屏幕尺寸与图形能力载入最高 8192 × 4096 的全景图。打开全景时无需下载三维校园。

### 三维模型

点击「三维模型」可选择画质。再次点击可保留当前镜头切换版本。下载期间显示已接收的资源大小、总大小和百分比，随后显示解析模型和准备光影的状态。下载时可切换版本或返回全景。支持浏览器原生解压时，网页分包接收并校验数据，单个包不超过 2 MiB。

- [高画质版](https://yangnorman.github.io/xmfls-model-viewer/#m/overview?v=fine)下载约 28.6 MB，包含更精细的建筑与教室、树木、地面材质、周边街区和远山。下载按钮单独提供[校园建筑](coast/detail/haicang-fine.glb)，浏览器另行组合植被、环境和材质。
- [快速版](https://yangnorman.github.io/xmfls-model-viewer/#m/overview?v=fast)沿用原有[轻量校园](coast/haicang.glb)，下载约 9.5 MB。两版共用独立的影片教室、公开课室和庭园小景。

三维版支持旋转、平移和缩放。旧地点链接、`studio/` 和 `study/` 入口继续可用。教室位于行政楼对面的教学楼，具体楼层和陈设按影片取景设定。竹园和雕塑的确切位置未核实。

不支持原生解压的浏览器会直接加载原始资源。此时高画质版约 46.1 MB，快速版约 15.4 MB，选择窗口按浏览器实际使用的传输方式显示大小。

### 版本对照

可从右上角的说明中打开六版同机位对照。六份校园模型均在相同机位和日光下重新渲染。通过版本菜单和中央分界线查看变化。日期对应建模阶段。下载总图收录五个固定角度及《海风起》的五张选帧，网页另有校训墙机位。

## 来源与许可

- 地图数据：© OpenStreetMap contributors，ODbL，https://www.openstreetmap.org/copyright 。对应的坐标与建筑轮廓提取文件位于 `map/haicang-layout-local.json`，沿用 ODbL。
- 渲染环境光与部分材质：Poly Haven，CC0，https://polyhaven.com/ 。早期展厅的环境光是 [Kloofendal 48d Partly Cloudy Pure Sky](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) 的缩小副本。
- 早期展厅另使用 Google `<model-viewer>` 4.4.0，Apache-2.0。随附版本在 GLTFLoader 建立 GPU 实例时传递原始图元的关联信息，供材质查询使用。第三方声明见 vendor/model-viewer-LICENSE.txt。
- Draco 1.5.6：Apache-2.0，详见 vendor/draco/LICENSE.txt。
- 星夜教室的喷绘参照梵高《星月夜》的公版复制图，按影片重新估计裁切与印色。[复制图来源与许可](https://commons.wikimedia.org/wiki/File:Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg)
- 本项目不声明拥有学校名称、标识或第三方照片的权利。原始实拍照片和含实拍的 PDF 不包含在此公开仓库中。

公开展示不意味着所有内容都获授任意再分发许可；引用地图和第三方组件时须遵守对应条款。

- 三维查看使用 Three.js 和 meshoptimizer，见[组件声明](coast/credits.txt)。打开 GLB 需支持 `EXT_meshopt_compression` 与 `KHR_mesh_quantization`。用静态 HTTP 服务托管本目录即可预览。
