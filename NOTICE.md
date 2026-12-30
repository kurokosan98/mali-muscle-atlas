# 第三方素材与数据声明（NOTICE）

本项目在产品层集成了以下开源数据与素材，相关权利归原作者所有：

## 1. 动作演示与扩展动作数据 — hasaneyldrm/exercises-dataset

- 来源：<https://github.com/hasaneyldrm/exercises-dataset>
- 使用内容：动作名称、分类、器械、目标肌群、10 种语言的动作步骤（含中文）以及 180×180 的演示 GIF / 缩略图。
- 许可：
  - 数据集结构、动作元数据与说明文本为 **MIT License**（Copyright © 2026 Hasan Emir Yıldırım）。
  - **动作演示媒体（GIF 与缩略图）版权归 Gym visual 所有**：**© Gym visual — <https://gymvisual.com/>**。原仓库以 180×180 分辨率、经权利人书面许可再分发；本项目按原样保留 180×180 规格与署名，未做放大或二次修改。
  - 媒体素材的使用与再分发受 [Gym visual Terms & Conditions](https://gymvisual.com/content/3-terms-and-conditions-of-use) 约束；如需在本项目之外再分发媒体素材，请自行向 Gym visual 确认授权。
- 对应文件：
  - `public/media/exercises/<数据集编号>.gif` / `.jpg`（原始 180×180 素材）
  - `src/product/data/exerciseMedia.js`、`src/product/data/datasetExercises.js`（由 `tools/fetch-exercise-media.mjs`、`tools/build-dataset-exercises.mjs` 生成）

## 2. 第三方 3D 渲染组件与模型数据

- **3D 渲染组件（第三方引用）**：本项目在 3D 模型渲染部分使用了开源项目 [human-atlas-3d](https://github.com/wangzh12023/human-atlas-3d)（MIT License，Copyright (c) 2026 Zihan Wang）提供的引擎模块（`src/engine/`：Atlas / CameraRig / 着色器，基于 three.js、meshoptimizer、WebGL2）及其模型数据管线。原始许可全文见 `src/engine/LICENSE-human-atlas-3d.txt`。
- 本项目是独立产品（界面、内容、交互与数据体系均为独立实现），仅将 human-atlas-3d 作为第三方渲染组件引用，与上游项目及其作者无隶属、合作或背书关系，也不代表上游项目。
- 3D 解剖数据：BodyParts3D（DBCLS）与 Human Reference Atlas（NIH HuBMAP），CC BY 4.0（见 `public/data/LICENSE`）。
