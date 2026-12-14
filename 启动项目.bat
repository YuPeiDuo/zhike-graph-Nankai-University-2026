@echo off
title 智课图谱 - 本地开发服务器
cd /d "%~dp0"

echo ==================================================
echo   智课图谱 · 课程知识图谱与培养计划管理系统
echo --------------------------------------------------
echo   正在启动本地开发服务器...
echo   启动后浏览器会自动打开 http://127.0.0.1:5173/
echo   保持本窗口打开，关闭窗口即停止服务
echo ==================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [错误] 未检测到 Node.js，请先安装 Node.js 20.19 以上版本：https://nodejs.org/
  echo.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo 首次运行，正在安装依赖，请稍候...
  call npm install
  if errorlevel 1 (
    echo.
    echo [错误] 依赖安装失败，请检查网络后重试。
    pause
    exit /b 1
  )
)

start "" /min powershell -NoProfile -Command "Start-Sleep -Seconds 5; Start-Process 'http://127.0.0.1:5173/'"

call npm run dev

echo.
echo 开发服务器已停止。
pause