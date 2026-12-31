# 肌理 Muscle Atlas · 人体 3D 肌肉科普与训练辅助

> 仓库地址：GitHub <https://github.com/kurokosan98/mali-muscle-atlas> · Gitee <https://gitee.com/coder-shenjun/mali-muscle-atlas>

独立开发的人体 3D 肌肉科普与训练辅助 Web 应用：用交互式 3D 模型认识肌腱、韧带、骨骼与肌肉，按区域 / 肌肉 / 可用器械查找训练动作（含动作演示 GIF），并在身体不适时以**候选式、非诊断**的方式了解可能涉及的肌肉与常见问题。

> 3D 模型渲染部分引用了开源项目 [human-atlas-3d](https://github.com/wangzh12023/human-atlas-3d)（MIT）的渲染引擎模块作为第三方组件；产品定位、内容体系、页面交互、动作库/演示与定位示意等均为本项目独立实现，与上游项目无隶属关系。
>
> 内容仅用于科普认知，不构成医疗诊断、治疗或训练处方。

## 功能概览

- **个人训练计划（独立模块 `src/product/plan/`）**：创建 / 编辑 / 保存个人计划；每份计划包含**热身、主训练、拉伸**三部分，可从动作库添加多个动作并调整顺序与组数；按动作类型决定每组填「次数」或「保持时间」（力量 / 有氧按次数，稳定 / 拉伸 / 放松按秒数），支持逐组填写重量与组间歇。「正在训练中」流程逐项展示热身、训练动作与拉伸并显示完成度，可标记完成、实时统计训练时长；结束后按日期写入**训练日历**，点击日期查看当天各动作的组数、每组次数 / 保持时间、重量与组间歇。数据保存在浏览器 localStorage，不依赖后端。
- **疼痛位置查询**：21 个正 / 背面点位（模型截图 + 编号圆点），点击查看候选肌肉、常见问题与**可能相关的运动损伤**；免责声明与红旗症状常驻。
- **运动损伤与康复参考**：62 种常见运动损伤（按 13 个部位 / 主题分组：症状、诱因、处理原则、参考恢复时间、参考康复训练）与 38 项康复训练（活动 / 拉伸 / 姿势训练 / 稳定性训练 / 力量训练，含动作描述、要领、起始姿势与运动分析），与点位结果双向关联。内容参考《运动损伤解剖学：康复训练》整理改写，仅作科普参考。

- **3D 肌肉探索**：肌腱 / 肌肉 / 骨骼 / 全部四种展示模式；肌腱模式下高亮跟腱、髌韧带、髂胫束、足底筋膜等；区域树聚焦、肌腱速查、肌肉选中（整块绿色高亮）、悬停提示、点击拾取、体型与视角切换。
- **肌肉详情**：名称、位置、功能、相关训练动作；定位示意采用 3D 模型截图，对应肌肉整块染绿（深层肌肉使用「骨骼 + 该肌」隔离视图）。
- **训练动作库（1,329 个动作）**：32 个中文审校精选动作（要点、注意事项、常见错误四要素）+ 1,297 个来自开源运动数据集 `hasaneyldrm/exercises-dataset` 的扩展动作（中文动作名、中文步骤、演示 GIF）。
  - 筛选：身体区域、肌肉、**可用器械（可多选，徒手始终包含）**、动作类型（力量 / 稳定 / 拉伸 / 放松 / 有氧）、难度；支持「加载更多」分批展示。
  - 动作详情：定位示意（主目标肌群绿色高亮）、动作演示 GIF、步骤、要点 / 注意事项 / 常见错误（精选动作）、相关或替代动作。
- **其他**：常见问题词条、全站搜索（肌肉 / 动作 / 问题 / 点位）、关于与完整免责声明、内容纠错（本地演示闭环）。

## 快速开始

环境：Node.js ≥ 22.12。

```bash
npm install
npm run dev        # 开发服务：http://127.0.0.1:5178 （同时监听局域网，可手机 / 其他电脑访问）
npm run build      # 生产构建到 dist/
npm run preview -- --host 127.0.0.1 --port 4173
```

> 动作演示媒体已随仓库提供（`public/media/exercises/`，180×180，约 138MB，© Gym visual，署名与条款见 NOTICE.md）；如需从上游重新同步，可执行 `npm run fetch:media && npm run fetch:dataset-media`。`npm run capture:assets` / `npm run capture:locators` 可重新生成 `public/img` 中的模型截图素材（需先启动预览服务）。

### 部署到 Cloudflare Workers（静态资源）

项目已包含 `wrangler.jsonc`（`assets.directory = ./dist`），可直接部署为 Workers Static Assets（无服务端逻辑）：

```bash
npm run build
npx wrangler deploy        # 或 npm run deploy；首次会要求登录 Cloudflare
npm run deploy:dry         # 仅校验配置，不上传
```

在 Cloudflare Dashboard 用 Git 连接部署（Workers Builds）时：
- 根目录 `/`；构建命令 `npm run build`；部署命令 `npx wrangler deploy`；预览构建命令使用 `npx wrangler versions upload`
- 构建环境 Node 版本由 `.node-version`（22）与 `package.json engines` 指定
- 产物为一个纯静态 Worker：~2,800 个文件（<20,000 上限），单文件最大约 4.6MB（<25MiB 上限）；hash 路由无需 SPA 回退
- 个人训练计划 / 训练历史保存在浏览器 localStorage，与部署位置无关

## 常用脚本

| 脚本 | 说明 |
|---|---|
| `npm run dev` | Vite 开发服务（端口 5178，`host: true` 监听局域网） |
| `npm run build` / `npm run preview` | 生产构建 / 预览（`emptyOutDir: false`，避免媒体大目录清理超时） |
| `npm run verify` | 无头浏览器交互回归（33+ 项，需先启动 preview 于 4173） |
| `npm run capture:assets` | 从 3D 模型截取正 / 背 / 肌腱模式透明底素材（`public/img/*.webp`） |
| `npm run capture:locators` | 生成定位示意截图（肌肉 / 目标肌群绿色高亮，`public/img/locator/`） |
| `npm run fetch:media` | 拉取精选动作对应的数据集演示素材并生成 `exerciseMedia.js` |
| `npm run fetch:dataset-media` | 下载全部扩展动作的 GIF / 缩略图（180×180，© Gym visual） |
| `npm run build:dataset` | 生成扩展动作库 `datasetExercises.js` 与中文名映射 `datasetNameMap.js` |

## 目录结构

```
src/
  engine/            第三方 3D 渲染组件（Atlas / CameraRig / 着色器，引用自 human-atlas-3d，MIT，见 LICENSE-human-atlas-3d.txt）
  product/
    app.js           Hash 路由、页头页脚、全局搜索、纠错模态
    explore3d.js     3D 探索控制器（展示模式、选中高亮、聚焦、取景）
    ui.js            图标、通用 UI 与定位示意组件
    data/            区域 / 肌肉 / 精选动作 / 数据集动作 / 疼痛点位 / 问题词条 / 定位映射
    views/           首页、3D 探索、肌肉、动作库、动作详情、疼痛、问题、搜索、关于
  plan/            个人训练计划独立模块：store.js（数据与本地持久化）、plans.js（计划列表+训练日历）、editor.js（计划编辑+动作选择）、session.js（正在训练中）、plan.css
  styles.css         设计令牌与全站样式
tools/               素材截取、数据集生成、回归验证脚本
public/
  data/              3D 模型数据（BodyParts3D / HRA，CC BY 4.0）
  img/               模型截图素材（首页主视觉、正背面图、定位图）
  media/exercises/   动作演示 GIF / 缩略图（180×180，© Gym visual，已入库）
```

## 数据与素材来源

- **3D 解剖数据**：BodyParts3D（DBCLS）与 Human Reference Atlas（NIH HuBMAP），CC BY 4.0。
- **第三方 3D 渲染组件**：本项目使用了开源项目 [human-atlas-3d](https://github.com/wangzh12023/human-atlas-3d)（MIT）的渲染引擎模块（基于 three.js、meshoptimizer、WebGL2）作为渲染组件，保留其原始许可与署名，未对其上游项目进行二次开发或再分发；本项目与上游项目无隶属关系。
- **扩展动作数据与演示**：[hasaneyldrm/exercises-dataset](https://github.com/hasaneyldrm/exercises-dataset)。数据集结构、动作名称原文与多语言步骤为 MIT；演示 GIF 与缩略图为 **© Gym visual — https://gymvisual.com/** 的 180×180 原始素材，按原仓库 NOTICE 要求保留署名与分辨率使用，使用与再分发受 Gym visual 条款约束。中文动作名由本站术语表翻译整理。详见 [NOTICE.md](./NOTICE.md)。
- **运动损伤与康复内容**：参考《运动损伤解剖学：康复训练》（Leigh Brandon 著，人民邮电出版社，2017）相关章节整理改写，非逐字复制；仅作科普参考，不构成诊疗或训练处方。
- 完整免责与版权声明见应用内「关于与免责声明」页。
