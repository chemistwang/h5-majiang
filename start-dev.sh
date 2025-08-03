#!/bin/bash

echo "启动麻将练习小程序开发环境..."

# 检查是否安装了依赖
if [ ! -d "backend/node_modules" ]; then
    echo "安装后端依赖..."
    cd backend && npm install && cd ..
fi

if [ ! -d "admin/node_modules" ]; then
    echo "安装管理后台依赖..."
    cd admin && npm install && cd ..
fi

# 检查环境配置文件
if [ ! -f "backend/.env" ]; then
    echo "复制环境配置文件..."
    cp backend/.env.example backend/.env
    echo "请编辑 backend/.env 文件配置数据库连接信息"
fi

# 启动后端服务
echo "启动后端服务..."
cd backend
npm run dev &
BACKEND_PID=$!
cd ..

# 等待后端启动
sleep 3

# 启动管理后台
echo "启动管理后台..."
cd admin
npm run dev &
ADMIN_PID=$!
cd ..

echo ""
echo "========================================"
echo "开发环境启动完成！"
echo "========================================"
echo "后端 API: http://localhost:3000"
echo "管理后台: http://localhost:3001"
echo "========================================"
echo "默认管理员账号: admin / admin123"
echo "========================================"
echo ""
echo "按 Ctrl+C 停止所有服务"

# 等待用户中断
trap 'echo "正在停止服务..."; kill $BACKEND_PID $ADMIN_PID; exit' INT
wait