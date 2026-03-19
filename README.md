# HowToCook-Nest

基于 NestJS 开发的菜谱服务 API，提供菜谱搜索、AI 对话、烹饪技巧查询等功能。

## 技术栈

- **框架**: NestJS
- **数据库**: MongoDB (Mongoose)
- **API 文档**: Swagger
- **AI 对接**: OpenAI 兼容 API

## 快速开始

### 安装依赖

```bash
npm install
```

### 配置环境变量

创建 `.env.local` 文件：

```env
OPENAI_API_KEY=your_api_key
OPENAI_BASE_URL=https://api.edgefn.net/v1
OPENAI_MODEL=your_model_name
MONGODB_URI=mongodb://localhost:27017/HowToCook
PORT=3003
```

### 运行项目

```bash
# 开发模式
npm run start:dev

# 生产模式
npm run build
npm run start:prod
```

### 访问 API 文档

启动服务后访问：`http://localhost:3003/api`

## API 接口

### App 模块

| 接口 | 方法 | 说明 |
|------|------|------|
| `/api` | GET | 服务状态查询 |

### Status 模块

| 接口 | 方法 | 说明 |
|------|------|------|
| `/api/status` | GET | 获取服务运行状态（内存、CPU、数据库等） |

### Recipes 模块

| 接口 | 方法 | 说明 |
|------|------|------|
| `/api/getRecipe` | GET | 根据关键字搜索菜谱 |
| `/api/randomRecipe` | GET | 随机获取一道菜谱 |
| `/api/getBabyFood` | GET | 获取所有婴儿食品菜谱 |
| `/api/getRecipeByTags` | GET | 根据标签获取随机菜谱（最多5条） |
| `/api/getTips` | GET | 获取所有烹饪技巧列表 |
| `/api/tipsDetail` | GET | 获取烹饪技巧详情 |

### Chat 模块

| 接口 | 方法 | 说明 |
|------|------|------|
| `/api/chat` | POST | AI 对话接口 |

## 接口详情

### GET /api/status

获取服务运行状态信息，所有数值均为纯数字，方便前端计算和绘图。

**返回示例**：

```json
{
  "health_status": "healthy",
  "timestamp": "2026-03-17T21:30:00.000Z",
  "server": {
    "uptime_seconds": 3600,
    "node_version": "v20.10.0",
    "platform": "win32",
    "os_type": "Windows_NT",
    "os_version": "10.0.19045",
    "cpu_cores": 4,
    "cpu_model": "Intel(R) Core(TM) i7-10700",
    "total_memory_bytes": 17179869184,
    "free_memory_bytes": 8589934592,
    "memory_usage_percent": 50.0,
    "load_average": null
  },
  "process": {
    "pid": 12345,
    "uptime_seconds": 1800,
    "memory_rss_bytes": 125829120,
    "heap_total_bytes": 83886080,
    "heap_used_bytes": 47185920,
    "external_bytes": 2097152,
    "memory_usage_percent": 0.73,
    "cpu_usage_percent": 25.5
  },
  "database": {
    "status": "connected",
    "name": "HowToCook",
    "latency_ms": 5.2
  }
}
```

**字段说明**：

| 字段 | 类型 | 说明 |
|------|------|------|
| health_status | string | 综合健康状态：healthy / warning / critical |
| timestamp | string | ISO 8601 时间戳 |
| **server** | | 服务器整机信息 |
| server.uptime_seconds | number | 系统运行时间（秒） |
| server.node_version | string | Node.js 版本 |
| server.platform | string | 操作系统平台 |
| server.os_type | string | 操作系统类型 |
| server.os_version | string | 操作系统版本 |
| server.cpu_cores | number | CPU 核心数 |
| server.cpu_model | string | CPU 型号 |
| server.total_memory_bytes | number | 总内存（字节） |
| server.free_memory_bytes | number | 空闲内存（字节） |
| server.memory_usage_percent | number | 内存使用率（百分比） |
| server.load_average | number[] | 系统负载（Windows 下为 null） |
| **process** | | Node.js 进程信息 |
| process.pid | number | 进程 ID |
| process.uptime_seconds | number | 进程运行时间（秒） |
| process.memory_rss_bytes | number | 物理内存占用（字节） |
| process.heap_total_bytes | number | 堆内存总量（字节） |
| process.heap_used_bytes | number | 堆内存已用（字节） |
| process.external_bytes | number | 外部内存（字节） |
| process.memory_usage_percent | number | 进程内存使用率（百分比） |
| process.cpu_usage_percent | number | CPU 使用率（百分比） |
| **database** | | 数据库信息 |
| database.status | string | 连接状态：connected / disconnected / connecting / error |
| database.name | string | 数据库名称 |
| database.latency_ms | number | 响应延迟（毫秒） |

**健康状态判断逻辑**：

| 状态 | 条件 |
|------|------|
| critical | 内存使用率 > 90% 或 数据库断开 |
| warning | 内存使用率 > 80% |
| healthy | 其他情况 |

### GET /api/getRecipeByTags

根据标签获取随机菜谱。

**参数**：

| 参数 | 必填 | 说明 |
|------|------|------|
| tags | 是 | 标签关键字，如"煮" |
| title | 否 | 排除的菜谱标题 |
| category_cn | 否 | 菜谱分类 |

**示例**：`/api/getRecipeByTags?tags=煮&title=红烧肉&category_cn=肉类`

### POST /api/chat

AI 对话接口。

**请求体**：

```json
{
  "question": "红烧肉怎么做？"
}
```

**返回**：

```json
{
  "success": true,
  "data": "红烧肉是一道经典的中式菜肴..."
}
```

## 部署

### 使用 PM2 部署

```bash
# 安装 PM2
npm install -g pm2

# 构建项目
npm run build

# 启动服务
pm2 start dist/main.js --name how-to-cook-nest

# 查看状态
pm2 status

# 查看日志
pm2 logs how-to-cook-nest
```

## License

MIT

## 推送到 Gitee

git push origin master

## 推送到 GitHub

git push github master
