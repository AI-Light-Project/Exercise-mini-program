#!/usr/bin/env python3
"""
download-gifs.py - 从 ExerciseDB CDN 批量下载 GIF 到分包 images/ 目录

功能：
  1. 读取所有分包的 data.json，提取 media_id
  2. 从 ExerciseDB CDN 下载对应 GIF 文件
  3. 支持并发下载（默认 max_workers=8）
  4. 自动跳过已存在且 > 1KB 的文件
  5. 记录下载失败的 media_id 到 failed_downloads.txt

用法：
  python3 download-gifs.py                    # 下载全部 GIF
  python3 download-gifs.py --limit 50          # 只下载前 50 个
  python3 download-gifs.py --pkg pkg-chest     # 只下载胸部分包的 GIF
  python3 download-gifs.py --dry-run           # 预览模式，只打印不下载
  python3 download-gifs.py --limit 100 --pkg pkg-back  # 组合使用

CDN 地址格式：
  https://static.exercisedb.dev/media/{media_id}.gif
"""

import argparse
import json
import os
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed

# ======================== 配置 ========================

# 项目根目录（脚本所在目录）
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
MINIPROGRAM_DIR = os.path.join(SCRIPT_DIR, "miniprogram")

# ExerciseDB CDN 基础地址
CDN_BASE_URL = "https://static.exercisedb.dev/media"

# 并发下载线程数
MAX_WORKERS = 8

# 文件最小有效大小（字节），小于此值视为下载失败
MIN_FILE_SIZE = 1024

# 下载失败记录文件
FAILED_LOG = os.path.join(SCRIPT_DIR, "failed_downloads.txt")

# 所有分包目录名
ALL_PACKAGES = [
    "pkg-waist",
    "pkg-upper-arms",
    "pkg-upper-legs",
    "pkg-back",
    "pkg-chest",
    "pkg-shoulders",
    "pkg-lower-legs",
    "pkg-lower-arms",
    "pkg-cardio",
    "pkg-neck",
]


# ======================== 工具函数 ========================

def load_download_tasks(packages: list[str] | None = None) -> list[dict]:
    """
    从主包 data/ 目录的 JSON 文件中提取下载任务列表
    返回: [{"media_id": "xxx", "pkg": "pkg-xxx", "dest": "/path/to/xxx.gif"}, ...]
    """
    tasks = []
    target_packages = packages if packages else ALL_PACKAGES
    data_dir = os.path.join(MINIPROGRAM_DIR, "data")

    for pkg in target_packages:
        data_path = os.path.join(data_dir, pkg + ".json")
        if not os.path.isfile(data_path):
            print(f"  警告: 未找到 data/{pkg}.json，跳过", file=sys.stderr)
            continue

        with open(data_path, "r", encoding="utf-8") as f:
            exercises = json.load(f)

        images_dir = os.path.join(MINIPROGRAM_DIR, pkg, "images")
        for ex in exercises:
            media_id = ex.get("media_id", "")
            if not media_id:
                continue
            dest = os.path.join(images_dir, f"{media_id}.gif")
            tasks.append({
                "media_id": media_id,
                "pkg": pkg,
                "dest": dest,
            })

    return tasks


def download_single_gif(task: dict) -> dict:
    """
    下载单个 GIF 文件
    返回: {"media_id": str, "pkg": str, "success": bool, "reason": str}
    """
    media_id = task["media_id"]
    dest = task["dest"]
    url = f"{CDN_BASE_URL}/{media_id}.gif"

    # 检查文件是否已存在且有效
    if os.path.isfile(dest):
        file_size = os.path.getsize(dest)
        if file_size > MIN_FILE_SIZE:
            return {
                "media_id": media_id,
                "pkg": task["pkg"],
                "success": True,
                "reason": "已存在",
            }

    # 确保目标目录存在
    os.makedirs(os.path.dirname(dest), exist_ok=True)

    # 下载文件（使用 urlopen + 请求头，兼容代理环境）
    try:
        req = urllib.request.Request(url, headers={
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': 'image/webp,image/apng,image/*,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.9',
            'Referer': 'https://exercisedb.io/',
        })
        with urllib.request.urlopen(req, timeout=30) as resp:
            data = resp.read()
        # 验证文件大小
        if len(data) <= MIN_FILE_SIZE:
            return {
                "media_id": media_id,
                "pkg": task["pkg"],
                "success": False,
                "reason": f"文件过小 ({len(data)}B)",
            }
        # 写入文件
        with open(dest, 'wb') as f:
            f.write(data)
        return {
            "media_id": media_id,
            "pkg": task["pkg"],
            "success": True,
            "reason": "下载成功",
        }
    except Exception as e:
        return {
            "media_id": media_id,
            "pkg": task["pkg"],
            "success": False,
            "reason": str(e),
        }


def print_progress(current: int, total: int, width: int = 40):
    """打印进度条"""
    if total == 0:
        return
    ratio = current / total
    filled = int(width * ratio)
    bar = "=" * filled + "-" * (width - filled)
    sys.stdout.write(f"\r  下载进度: [{bar}] {current}/{total} ({ratio:.1%})")
    sys.stdout.flush()
    if current == total:
        print()  # 下载完成后换行


# ======================== 主流程 ========================

def main():
    # 解析命令行参数
    parser = argparse.ArgumentParser(
        description="从 ExerciseDB CDN 批量下载 GIF 到分包 images/ 目录",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
示例用法:
  python3 download-gifs.py                        # 下载全部 GIF
  python3 download-gifs.py --limit 50              # 只下载前 50 个
  python3 download-gifs.py --pkg pkg-chest         # 只下载胸部分包
  python3 download-gifs.py --dry-run               # 预览模式
  python3 download-gifs.py --limit 100 --pkg pkg-back   # 组合使用
        """,
    )
    parser.add_argument(
        "--limit",
        type=int,
        default=0,
        help="只下载前 N 个 GIF（0 表示不限制）",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="只打印要下载的 URL，不实际下载",
    )
    parser.add_argument(
        "--pkg",
        type=str,
        default=None,
        help="只下载指定分包的 GIF（如 pkg-chest）",
    )
    args = parser.parse_args()

    print("=" * 60)
    print("  fitness-miniapp GIF 下载工具")
    print("=" * 60)
    print()

    # 1. 确定目标分包
    target_packages = None
    if args.pkg:
        if args.pkg not in ALL_PACKAGES:
            print(f"错误: 未知分包 '{args.pkg}'", file=sys.stderr)
            print(f"可选分包: {', '.join(ALL_PACKAGES)}", file=sys.stderr)
            sys.exit(1)
        target_packages = [args.pkg]
        print(f"目标分包: {args.pkg}")
    else:
        print(f"目标分包: 全部 ({len(ALL_PACKAGES)} 个)")

    # 2. 加载下载任务
    tasks = load_download_tasks(target_packages)
    print(f"共发现 {len(tasks)} 个 GIF 下载任务")

    # 3. 应用数量限制
    if args.limit > 0:
        tasks = tasks[: args.limit]
        print(f"限制下载前 {args.limit} 个")

    if not tasks:
        print("没有需要下载的任务")
        return

    print()

    # 4. 预览模式
    if args.dry_run:
        print("=== 预览模式（不实际下载）===")
        print()
        for task in tasks:
            url = f"{CDN_BASE_URL}/{task['media_id']}.gif"
            print(f"  [{task['pkg']}] {url}")
        print()
        print(f"共 {len(tasks)} 个文件待下载")
        return

    # 5. 并发下载
    failed = []
    skipped = 0
    downloaded = 0
    completed_count = 0

    with ThreadPoolExecutor(max_workers=MAX_WORKERS) as executor:
        # 提交所有任务
        future_to_task = {
            executor.submit(download_single_gif, task): task for task in tasks
        }

        # 收集结果
        for future in as_completed(future_to_task):
            result = future.result()
            completed_count += 1
            print_progress(completed_count, len(tasks))

            if result["success"]:
                if result["reason"] == "已存在":
                    skipped += 1
                else:
                    downloaded += 1
            else:
                failed.append(result)

    # 6. 输出统计
    print()
    print("-" * 40)
    print(f"  下载成功:  {downloaded} 个")
    print(f"  已存在跳过:  {skipped} 个")
    print(f"  下载失败:  {len(failed)} 个")
    print("-" * 40)

    # 7. 记录失败列表
    if failed:
        with open(FAILED_LOG, "w", encoding="utf-8") as f:
            for item in failed:
                url = f"{CDN_BASE_URL}/{item['media_id']}.gif"
                f.write(f"{url}\t{item['pkg']}\t{item['reason']}\n")
        print()
        print(f"失败记录已保存到: {FAILED_LOG}")
        print("可修复后重新运行，已成功下载的文件会自动跳过")
    else:
        # 如果没有失败，清空之前的失败记录
        if os.path.isfile(FAILED_LOG):
            os.remove(FAILED_LOG)
        print()
        print("全部下载完成！")


if __name__ == "__main__":
    main()
