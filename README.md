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

获取服务运行状态信息。

**返回示例**：

```json
{
  "success": true,
  "data": {
    "server": {
      "uptime": 3600.5,
      "nodeVersion": "v20.x.x",
      "platform": "win32",
      "cpuCores": 4,
      "totalMemory": "16.00 GB",
      "freeMemory": "8.50 GB"
    },
    "process": {
      "memory": {
        "rss": "120.50 MB",
        "heapTotal": "80.00 MB",
        "heapUsed": "45.00 MB",
        "external": "2.00 MB"
      },
      "cpu": {
        "user": 5000000,
        "system": 3000000
      }
    },
    "database": {
      "status": "connected",
      "name": "HowToCook"
    },
    "timestamp": "2026/3/17 12:00:00"
  }
}
```

**字段说明**：

| 字段 | 说明 |
|------|------|
| server.uptime | 服务运行时间（秒） |
| server.nodeVersion | Node.js 版本 |
| server.platform | 操作系统平台 |
| server.cpuCores | CPU 核心数 |
| server.totalMemory | 服务器总内存 |
| server.freeMemory | 服务器空闲内存 |
| process.memory.rss | 进程物理内存占用 |
| process.memory.heapUsed | 堆内存使用量 |
| process.cpu.user | CPU 用户态时间（微秒） |
| process.cpu.system | CPU 系统态时间（微秒） |
| database.status | 数据库连接状态 |
| database.name | 数据库名称 |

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
