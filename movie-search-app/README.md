# 电影搜索应用

一个基于 Vue3 + Vite + Pinia + Axios 的电影搜索应用前端。

## 技术栈

- **Vue 3** - 渐进式 JavaScript 框架
- **Vite** - 下一代前端构建工具
- **Pinia** - Vue 3 状态管理库
- **Axios** - HTTP 客户端库
- **Vue Router** - Vue.js 官方路由管理器

## 目录结构

```
movie-search-app/
├── index.html                 # 入口 HTML
├── package.json               # 项目依赖配置
├── vite.config.js             # Vite 配置文件
├── src/
│   ├── main.js                # 应用入口
│   ├── App.vue                # 根组件
│   ├── styles/
│   │   └── base.css           # 基础样式
│   ├── router/
│   │   └── index.js           # 路由配置
│   ├── api/
│   │   ├── request.js         # Axios 封装
│   │   └── movie.js           # 电影接口封装
│   ├── stores/
│   │   └── movie.js           # Pinia 状态管理
│   ├── components/
│   │   ├── MovieCard.vue      # 电影卡片组件
│   │   └── EpisodeItem.vue    # 剧集列表项组件
│   └── views/
│       ├── Home.vue           # 首页（搜索 + 列表）
│       ├── MovieDetail.vue    # 电影详情页
│       └── Player.vue         # 播放页
└── README.md                  # 使用说明
```

## 安装步骤

### 1. 进入项目目录

```bash
cd movie-search-app
```

### 2. 安装依赖

```bash
npm install
```

### 3. 启动开发服务器

```bash
npm run dev
```

启动成功后，访问 http://localhost:5173 即可使用应用。

### 4. 构建生产版本

```bash
npm run build
```

### 5. 预览生产构建

```bash
npm run preview
```

## 功能说明

### 首页（Home.vue）

- 顶部搜索框，支持关键词搜索
- 电影列表展示（2/4/6 列响应式布局）
- 支持下拉滚动加载更多
- 空状态和加载状态提示
- 搜索时自动重置页码

### 电影详情页（MovieDetail.vue）

- 影片封面、标题、分类、年份、地区等信息
- 影片简介
- 剧集列表（点击跳转到播放页）
- 相关推荐列表
- 无剧集时显示"暂无剧集"提示

### 播放页（Player.vue）

- HTML5 video 播放器
- 当前剧集标题显示
- 上一集/下一集切换
- 播放失败提示
- 播放地址为空提示
- 播放结束后自动播放下一集

## API 接口

### 1. 电影列表接口

```javascript
GET /api/video/list
```

**请求参数**：
- `page`: 页码，默认 1
- `limit`: 每页数量，默认 15
- `key`: 搜索关键词，可为空

**返回解析**：
- `movies`: 电影列表数组
- `total`: 总数
- `page`: 当前页
- `lastPage`: 最后一页
- `hasMore`: 是否还有下一页

### 2. 电影详情接口

```javascript
GET /api/video/detail/{contentId}
```

**返回字段**：
- `id`: 影片 ID
- `title`: 影片标题
- `cover`: 封面
- `intro`: 简介
- `category_name`: 分类
- `year_name`: 年份
- `region_name`: 地区
- `episode_list`: 剧集列表
- `recommend_list`: 推荐列表

### 3. 剧集详情接口

```javascript
GET /api/video/episodeDetail/{episodeId}
```

**返回字段**：
- `id`: 剧集 ID
- `video_id`: 影片 ID
- `title`: 剧集标题
- `play_url`: 播放地址
- `play_type`: 播放类型
- `duration`: 时长
- `display_no`: 第几集
- `status`: 状态

## 状态管理（Pinia Store）

### state

- `keyword`: 当前搜索关键词
- `movies`: 当前电影列表
- `page`: 当前页码
- `lastPage`: 最后一页
- `hasMore`: 是否还有下一页
- `total`: 总数
- `loading`: 是否加载中
- `error`: 错误信息
- `currentMovie`: 当前影片详情
- `currentEpisode`: 当前剧集详情
- `playUrl`: 当前播放地址

### actions

- `fetchMovies(reset)`: 获取电影列表
- `fetchMovieDetail(contentId)`: 获取电影详情
- `fetchEpisodeDetail(episodeId)`: 获取剧集详情
- `setKeyword(keyword)`: 设置搜索关键词
- `clearCurrentMovie()`: 清除当前影片
- `clearPlayUrl()`: 清除播放地址

## 代码模块化说明

### API 层

- `src/api/request.js`: Axios 实例配置，包含 baseURL、timeout、请求/响应拦截器
- `src/api/movie.js`: 电影相关接口封装，方便后续替换后端接口

### 状态层

- `src/stores/movie.js`: Pinia store，集中管理应用状态

### 组件层

- `src/components/MovieCard.vue`: 可复用的电影卡片
- `src/components/EpisodeItem.vue`: 可复用的剧集列表项

### 视图层

- `src/views/Home.vue`: 首页视图
- `src/views/MovieDetail.vue`: 详情页视图
- `src/views/Player.vue`: 播放页视图

## 响应式布局

- 移动端：2 列电影卡片
- 平板端（≥768px）：4 列电影卡片
- 桌面端（≥1024px）：6 列电影卡片

## 注意事项

1. **播放地址**：play_url 是临时地址，每次点击播放时重新请求，不做长期缓存
2. **接口兼容**：request.js 已处理多种返回结构，可根据实际接口调整
3. **移动端适配**：所有组件均使用响应式布局，支持移动端触摸操作
4. **错误处理**：所有接口请求都包含 loading 和 error 状态处理
5. **模块化设计**：代码结构清晰，方便后续替换为自己的后端接口

## 后续扩展建议

如需添加其他功能，可参考以下模块化设计：

1. **新增接口**：在 `src/api/movie.js` 中添加新函数
2. **新增状态**：在 `src/stores/movie.js` 中添加 state 和 actions
3. **新增页面**：在 `src/views/` 创建新组件，并在 `src/router/index.js` 中添加路由
4. **新增组件**：在 `src/components/` 创建可复用组件

## 接口域名

当前使用的接口域名：https://mlv83m.zinet.top

如需更换为自己的后端，只需修改：

1. `src/api/request.js` 中的 `baseURL`
2. 根据实际情况调整 `src/api/movie.js` 中的接口路径和参数
