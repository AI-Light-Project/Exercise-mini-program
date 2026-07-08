#!/usr/bin/env python3
"""
build-data.py - 从 exercises-dataset 生成小程序分包数据

数据来源: https://github.com/hasaneyldrm/exercises-dataset
原始数据格式: data/exercises.json (JSON数组，每个练习含 media_id/category/instructions 等)

用法:
  python3 build-data.py                  # 自动下载或读取本地 exercises.json
  python3 build-data.py --local path    # 指定本地数据文件路径
"""

import json
import os
import sys
import urllib.request

# ======================== 配置 ========================
DATA_URL = "https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/data/exercises.json"
LOCAL_FILE = "exercises.json"

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
MINIPROGRAM_DIR = os.path.join(SCRIPT_DIR, "miniprogram")

# 分包映射：category(英文) → 分包目录名
PKG_MAP = {
    "waist": "pkg-waist",
    "upper arms": "pkg-upper-arms",
    "upper legs": "pkg-upper-legs",
    "back": "pkg-back",
    "chest": "pkg-chest",
    "shoulders": "pkg-shoulders",
    "lower legs": "pkg-lower-legs",
    "lower arms": "pkg-lower-arms",
    "cardio": "pkg-cardio",
    "neck": "pkg-neck",
}


def download_file(url, dest):
    """从URL下载文件，支持大文件"""
    try:
        print(f"正在下载: {url}")
        req = urllib.request.Request(url, headers={
            'User-Agent': 'Mozilla/5.0',
            'Accept': 'application/json'
        })
        with urllib.request.urlopen(req, timeout=120) as resp:
            with open(dest, 'wb') as f:
                total = 0
                while True:
                    chunk = resp.read(1024 * 1024)  # 1MB chunks
                    if not chunk:
                        break
                    f.write(chunk)
                    total += len(chunk)
                    print(f"\r  已下载: {total / 1024 / 1024:.1f} MB", end='', flush=True)
        print(f"\n已保存到: {dest}")
        return True
    except Exception as e:
        print(f"\n下载失败: {e}", file=sys.stderr)
        return False


def build_exercise_item(ex):
    """从原始数据构建精简的练习对象，返回 None 表示应过滤"""
    # exercises-dataset 的数据字段
    media_id = ex.get("media_id", "")
    if not media_id:
        return None

    category = ex.get("category", "").strip().lower()
    if not category:
        category = ex.get("body_part", "").strip().lower()
    if not category:
        return None

    # instructions 是对象 {en: "...", zh: "...", ...}
    raw_instructions = ex.get("instructions", {})
    raw_steps = ex.get("instruction_steps", {})

    if isinstance(raw_instructions, str):
        raw_instructions = {"en": raw_instructions}
    if isinstance(raw_steps, str):
        raw_steps = {"en": [raw_steps]}

    # 提取中英文说明
    zh_inst = ""
    en_inst = ""
    zh_steps = []
    en_steps = []

    if isinstance(raw_instructions, dict):
        zh_inst = raw_instructions.get("zh", "") or ""
        en_inst = raw_instructions.get("en", "") or ""

    if isinstance(raw_steps, dict):
        zh_steps = raw_steps.get("zh", []) or []
        en_steps = raw_steps.get("en", []) or []
    elif isinstance(raw_steps, list):
        en_steps = raw_steps

    # 如果没有中文，尝试用英文
    if not zh_inst and en_inst:
        zh_inst = en_inst
    if not zh_steps and en_steps:
        zh_steps = en_steps

    # secondary_muscles
    secondary = ex.get("secondary_muscles", [])
    if not isinstance(secondary, list):
        secondary = []

    return {
        "id": str(ex.get("id", "")).strip(),
        "name": ex.get("name", ""),
        "category": category,
        "body_part": category,
        "equipment": ex.get("equipment", ""),
        "target": ex.get("target", ""),
        "muscle_group": ex.get("muscle_group", ""),
        "secondary_muscles": secondary,
        "instructions": {
            "zh": zh_inst,
            "en": en_inst,
        },
        "instruction_steps": {
            "zh": zh_steps,
            "en": en_steps,
        },
        "media_id": media_id,
    }


def main():
    print("=" * 60)
    print("  健身教练小程序 - 数据构建工具")
    print("=" * 60)
    print()

    # 1. 加载数据源
    # 检查命令行参数
    local_path = None
    for i, arg in enumerate(sys.argv):
        if arg == "--local" and i + 1 < len(sys.argv):
            local_path = sys.argv[i + 1]

    if not local_path:
        local_path = os.path.join(SCRIPT_DIR, LOCAL_FILE)

    raw_data = None

    if os.path.isfile(local_path):
        size = os.path.getsize(local_path)
        print(f"使用本地数据文件: {local_path} ({size / 1024:.0f} KB)")
        with open(local_path, "r", encoding="utf-8") as f:
            raw_data = json.load(f)
    else:
        print(f"本地未找到 {LOCAL_FILE}，尝试从远程下载...")
        print(f"  URL: {DATA_URL}")
        print()
        temp_path = os.path.join(SCRIPT_DIR, LOCAL_FILE)
        if download_file(DATA_URL, temp_path):
            with open(temp_path, "r", encoding="utf-8") as f:
                raw_data = json.load(f)
        else:
            print()
            print("自动下载失败，请手动操作：")
            print(f"  1. 用浏览器打开: {DATA_URL}")
            print(f"  2. 另存为 {LOCAL_FILE} 到项目根目录")
            print(f"  3. 重新运行: python3 build-data.py")
            print()
            print("  或使用代理下载:")
            print(f"  curl -L -o {LOCAL_FILE} '{DATA_URL}'")
            sys.exit(1)

    # 处理数据结构
    if isinstance(raw_data, dict):
        if "data" in raw_data:
            exercises = raw_data["data"]
        elif "exercises" in raw_data:
            exercises = raw_data["exercises"]
        else:
            # 可能是单条数据
            exercises = [raw_data]
    elif isinstance(raw_data, list):
        exercises = raw_data
    else:
        print(f"无法识别的数据格式: {type(raw_data)}", file=sys.stderr)
        sys.exit(1)

    print(f"共加载 {len(exercises)} 条原始数据")
    print()

    # 2. 按分类分组并构建精简数据
    category_data = {pkg: [] for pkg in PKG_MAP.values()}
    total_count = 0
    skipped_no_media = 0
    skipped_no_category = 0

    for ex in exercises:
        item = build_exercise_item(ex)
        if item is None:
            media_id = ex.get("media_id", "")
            category = ex.get("category", "") or ex.get("body_part", "")
            if not media_id:
                skipped_no_media += 1
            elif not category:
                skipped_no_category += 1
            else:
                skipped_no_category += 1
            continue

        category = item["category"]
        if category in PKG_MAP:
            pkg_name = PKG_MAP[category]
            category_data[pkg_name].append(item)
            total_count += 1
        else:
            print(f"  警告: 未知分类 '{category}'，练习: {item['name']}")
            skipped_no_category += 1

    # 3. 写入主包 data/ 目录（压缩格式）
    print("生成数据文件:")
    data_dir = os.path.join(MINIPROGRAM_DIR, "data")
    os.makedirs(data_dir, exist_ok=True)
    for pkg_name, data in sorted(category_data.items()):
        output_path = os.path.join(data_dir, pkg_name + ".json")
        with open(output_path, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
        size = os.path.getsize(output_path)
        print(f"  {pkg_name:20s}: {len(data):>4} 个练习  ({size / 1024:.0f} KB)")

    # 4. 打印统计信息
    print()
    print("-" * 40)
    print(f"  总计写入:       {total_count} 个练习")
    print(f"  无 media_id:     {skipped_no_media} 个 (已跳过)")
    print(f"  无分类匹配:     {skipped_no_category} 个 (已跳过)")
    print("-" * 40)
    print()
    print("数据构建完成!")
    print()
    print("下一步 - 下载 GIF 图片:")
    print("  python3 download-gifs.py              # 下载全部 GIF")
    print("  python3 download-gifs.py --limit 50  # 先下载前50个测试")
    print("  python3 download-gifs.py --dry-run    # 预览要下载的文件")
    print()


if __name__ == "__main__":
    main()
