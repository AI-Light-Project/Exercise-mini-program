# 健身教练 - 微信小程序

基于 [exercises-dataset](https://github.com/hasaneyldrm/exercises-dataset)（862+ 个健身动作）构建的个人健身教练小程序。

## 功能特点

- **862+ 个健身动作**：覆盖全身10个部位（腰腹、手臂、腿部、背部、胸部、肩部、小腿、前臂、有氧、颈部）
- **GIF动画演示**：每个动作都有标准动作演示GIF，支持CDN在线加载或本地离线加载
- **中英双语**：支持中文/英文切换，所有动作说明和UI均双语
- **离线可用**：无需数据库，所有数据本地存储，GIF优先本地加载
- **训练计时器**：内置倒计时器和组数记录功能
- **收藏管理**：收藏喜欢的动作，随时查看
- **训练队列**：浏览时添加动作到训练队列，按顺序完成训练
- **快速训练**：一键生成随机训练或自重训练计划
- **训练记录**：本地记录训练历史和统计（连续天数、总训练次数）
- **分包加载**：GIF图片按身体部位分包，优化首次加载速度

## 项目结构

```
fitness-miniapp/
├── project.config.json          # 微信小程序项目配置
├── build-data.py                # 数据构建脚本（从原始JSON生成按部位分类的数据）
├── download-gifs.py             # GIF批量下载脚本
├── miniprogram/                 # 小程序主目录
│   ├── app.js / app.json / app.wxss   # 全局配置
│   ├── sitemap.json
│   ├── data/                    # 主包数据（按部位分类的JSON，共862+条）
│   │   ├── pkg-waist.json       # 腰腹
│   │   ├── pkg-upper-arms.json  # 手臂
│   │   ├── pkg-upper-legs.json  # 腿部
│   │   ├── pkg-back.json        # 背部
│   │   ├── pkg-chest.json       # 胸部
│   │   ├── pkg-shoulders.json   # 肩部
│   │   ├── pkg-lower-legs.json  # 小腿
│   │   ├── pkg-lower-arms.json  # 前臂
│   │   ├── pkg-cardio.json      # 有氧
│   │   └── pkg-neck.json        # 颈部
│   ├── pages/                   # 主包页面
│   │   ├── index/               # 首页（分类浏览、今日推荐、快速开始）
│   │   ├── category/            # 分类列表 + 全局搜索 + 收藏列表
│   │   ├── detail/              # 动作详情（GIF大图 + 步骤说明）
│   │   ├── workout/             # 训练模式（计时器 + 组数 + 队列管理）
│   │   └── my/                  # 个人中心（统计 + 收藏 + 记录 + 语言切换）
│   ├── utils/                   # 工具函数
│   │   ├── data.js              # 数据加载、字段格式化、路径解析
│   │   └── storage.js           # 本地存储管理（收藏、历史、队列）
│   └── pkg-*/                   # 分包（存放对应部位的GIF图片）
│       └── images/              # GIF 图片目录
```

## 快速开始

### 前置要求

- [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)（最新稳定版）
- Python 3.7+（用于数据处理和GIF下载，可选）

### 方式一：直接导入运行（推荐，使用CDN加载GIF）

本项目已包含完整的动作数据，可以直接导入微信开发者工具运行，GIF通过CDN在线加载：

1. 打开微信开发者工具
2. 点击「导入项目」
3. 选择 `fitness-miniapp` 文件夹
4. AppID 选择「测试号」（或填写你自己的小程序 AppID）
5. 点击「确定」，等待编译完成
6. 在模拟器中即可预览和使用

> 首次使用CDN加载GIF时，需要在微信开发者工具中关闭「不校验合法域名」选项（详情 → 本地设置 → 不校验合法域名... 打勾），或在小程序后台配置 `static.exercisedb.dev` 为downloadFile合法域名。

### 方式二：下载GIF到本地（离线可用）

如果你想离线使用所有GIF，可以批量下载到本地分包中：

```bash
# 进入项目目录
cd fitness-miniapp

# 下载全部 GIF（约862个，预计150-200MB，耗时较长）
python3 download-gifs.py

# 或者先下载前50个测试
python3 download-gifs.py --limit 50

# 或者只下载某个部位的GIF
python3 download-gifs.py --pkg pkg-chest

# 预览要下载的文件列表（不实际下载）
python3 download-gifs.py --dry-run
```

下载完成后，重新编译小程序，GIF将优先从本地加载。

### 方式三：重新构建数据（可选）

如果你获取到了更新的 exercises.json 数据源，可以重新生成数据文件：

```bash
# 下载最新数据源
curl -L -o exercises.json "https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/data/exercises.json"

# 重新构建数据
python3 build-data.py
```

数据将生成到 `miniprogram/data/` 目录下。

## 上线部署步骤

### 1. 注册小程序账号

- 访问 [微信公众平台](https://mp.weixin.qq.com/)
- 注册「小程序」账号（个人主体即可）
- 完成邮箱验证和实名认证

### 2. 获取 AppID

- 登录小程序后台 → 开发 → 开发设置
- 复制「AppID(小程序ID)」

### 3. 配置项目

- 打开 `project.config.json`
- 将 `"appid": "touristappid"` 替换为你的真实 AppID
- 保存

### 4. 配置服务器域名（如使用CDN）

如果你使用CDN加载GIF，需要在小程序后台配置：

- 登录小程序后台 → 开发 → 开发设置 → 服务器域名
- 在「downloadFile合法域名」中添加：`https://static.exercisedb.dev`
- 在「request合法域名」中如有需要也添加相同域名

### 5. 上传代码

- 打开微信开发者工具
- 点击右上角「上传」按钮
- 填写版本号和项目备注（如：v1.0.0 初始版本）
- 等待上传完成

### 6. 提交审核

- 登录 [微信公众平台](https://mp.weixin.qq.com/)
- 进入「版本管理」
- 找到「开发版本」，点击「提交审核」
- 填写小程序功能介绍和类目（建议选择「生活服务-健身」或「工具」类目）
- 提交审核，通常1-3个工作日完成

### 7. 发布上线

- 审核通过后，在「版本管理」中点击「发布」
- 小程序即可被搜索和使用

## 包大小说明

微信小程序大小限制：
- **主包**：不超过 2MB
- **单个分包**：不超过 2MB
- **整个小程序所有包**：不超过 20MB

本项目当前大小分布：

| 内容 | 大小 | 位置 |
|------|------|------|
| 动作数据（JSON） | 约 1.7MB | 主包 `data/` |
| 页面代码 | 约 116KB | 主包 `pages/` |
| 工具函数 | 约 24KB | 主包 `utils/` |
| 全局配置 | 约 10KB | 主包根目录 |
| **主包总计** | **约 1.85MB** | **< 2MB ✅** |
| 各分包（仅页面占位） | 约 28KB/个 | `pkg-*/` |
| GIF 图片（如本地存储） | 15-40MB/分包 | `pkg-*/images/` |

> 建议：GIF 文件体积较大，个人使用建议通过CDN在线加载，可大幅减小包体积；如需离线使用，可只下载常用部位的GIF放入对应分包。

## 自定义

### 修改主题颜色

编辑 `miniprogram/app.wxss`，修改 CSS 变量：

```css
:root {
  --accent: #00d4aa;          /* 主题色（薄荷绿） */
  --accent-dark: #00b894;
  --bg-primary: #0f0f1a;      /* 页面背景（深色） */
  --bg-nav: #1a1a2e;          /* 导航栏背景 */
  --bg-card: rgba(255,255,255,0.05);  /* 卡片背景 */
}
```

### 数据字段说明

每个动作包含以下字段：

```json
{
  "id": "0001",
  "name": "动作英文名",
  "category": "chest",
  "body_part": "chest",
  "equipment": "body weight",
  "target": "pectorals",
  "muscle_group": "triceps",
  "secondary_muscles": ["triceps", "shoulders"],
  "instructions": {
    "zh": "中文整体说明",
    "en": "English overall instructions"
  },
  "instruction_steps": {
    "zh": ["步骤一", "步骤二", "步骤三"],
    "en": ["Step 1", "Step 2", "Step 3"]
  },
  "media_id": "ABC12345"
}
```

## 技术栈

- **前端框架**：微信小程序原生框架
- **数据存储**：`wx.getStorageSync` / `wx.setStorageSync`（本地缓存）
- **数据源**：[exercises-dataset](https://github.com/hasaneyldrm/exercises-dataset) by hasaneyldrm
- **GIF来源**：[ExerciseDB](https://static.exercisedb.dev/)

## 许可

本项目仅供个人学习使用。动作数据来源于开源项目 exercises-dataset，GIF 图片来源于 ExerciseDB CDN。
