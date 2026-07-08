#!/bin/bash
# build-data.sh
# 从 exercises-dataset 原始 CSV/JSON 数据中提取各分类的动作数据，
# 生成各分包的 data.json 文件
#
# 使用方式:
#   ./build-data.sh <source_csv_or_json_file>
#
# 数据源: exercises-dataset (1324个健身动作)
# 输出: 每个分包目录下的 data.json

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
MINIPROGRAM_DIR="$SCRIPT_DIR/miniprogram"

# 分类到分包的映射
declare -A PKG_MAP=(
  ["waist"]="pkg-waist"
  ["upper arms"]="pkg-upper-arms"
  ["upper legs"]="pkg-upper-legs"
  ["back"]="pkg-back"
  ["chest"]="pkg-chest"
  ["shoulders"]="pkg-shoulders"
  ["lower legs"]="pkg-lower-legs"
  ["lower arms"]="pkg-lower-arms"
  ["cardio"]="pkg-cardio"
  ["neck"]="pkg-neck"
)

SOURCE_FILE="$1"

if [[ -z "$SOURCE_FILE" || ! -f "$SOURCE_FILE" ]]; then
  echo "Usage: $0 <source_csv_or_json_file>"
  echo ""
  echo "Source file can be:"
  echo "  - CSV file from exercises-dataset (Kaggle)"
  echo "  - JSON file with exercise data"
  echo ""
  echo "Expected CSV columns: id, name, bodyPart, target, equipment, gifUrl, images, secondaryMuscles, instructions"
  exit 1
fi

# 使用 python3 处理数据
python3 << PYTHON_SCRIPT
import json
import csv
import os

source_file = "$SOURCE_FILE"
miniprogram_dir = "$MINIPROGRAM_DIR"

pkg_map = {
    "waist": "pkg-waist",
    "upper arms": "pkg-upper-arms",
    "upper legs": "pkg-upper-legs",
    "back": "pkg-back",
    "chest": "pkg-chest",
    "shoulders": "pkg-shoulders",
    "lower legs": "pkg-lower-legs",
    "lower arms": "pkg-lower-arms",
    "cardio": "pkg-cardio",
    "neck": "pkg-neck"
}

exercises = []

# 读取源数据
if source_file.endswith('.json'):
    with open(source_file, 'r', encoding='utf-8') as f:
        exercises = json.load(f)
    if isinstance(exercises, dict) and 'data' in exercises:
        exercises = exercises['data']
elif source_file.endswith('.csv'):
    with open(source_file, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            exercises.append(row)

# 按 bodyPart 分组
category_data = {key: [] for key in pkg_map}
total = 0
skipped = 0

for ex in exercises:
    body_part = ex.get('bodyPart', '').strip().lower()
    if not body_part:
        skipped += 1
        continue

    # 匹配分类
    matched = False
    for cat_key in pkg_map:
        if body_part == cat_key or cat_key in body_part or body_part in cat_key:
            # 提取 GIF URL
            gif_url = ex.get('gifUrl', '')
            if not gif_url:
                images = ex.get('images', '')
                if images:
                    if isinstance(images, str):
                        try:
                            img_list = json.loads(images.replace("'", '"'))
                            gif_url = img_list[0] if img_list else ''
                        except:
                            gif_url = images
                    elif isinstance(images, list) and len(images) > 0:
                        gif_url = images[0]

            # 提取 media_id
            media_id = ''
            if gif_url:
                media_id = gif_url.replace('.gif', '').split('/')[-1]

            entry = {
                "id": int(ex.get('id', 0)),
                "name": ex.get('name', ''),
                "bodyPart": body_part,
                "target": ex.get('target', ''),
                "equipment": ex.get('equipment', ''),
                "gifUrl": media_id if media_id else '',
                "secondaryMuscles": ex.get('secondaryMuscles', []),
                "instructions": ex.get('instructions', [])
            }

            # secondaryMuscles 和 instructions 可能是 JSON 字符串
            if isinstance(entry['secondaryMuscles'], str):
                try:
                    entry['secondaryMuscles'] = json.loads(entry['secondaryMuscles'].replace("'", '"'))
                except:
                    entry['secondaryMuscles'] = []
            if isinstance(entry['instructions'], str):
                try:
                    entry['instructions'] = json.loads(entry['instructions'].replace("'", '"'))
                except:
                    entry['instructions'] = []

            category_data[cat_key].append(entry)
            total += 1
            matched = True
            break

    if not matched:
        skipped += 1

# 写入各分包的 data.json
for cat_key, pkg_name in pkg_map.items():
    data = category_data[cat_key]
    output_path = os.path.join(miniprogram_dir, pkg_name, 'data.json')
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    print(f"{pkg_name}/data.json: {len(data)} exercises")

print(f"\nTotal: {total} exercises")
print(f"Skipped: {skipped} exercises (unmatched bodyPart)")
PYTHON_SCRIPT

echo ""
echo "=== Data build complete ==="
echo "Run ./download-gifs.sh to download GIF images"