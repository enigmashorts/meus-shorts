import shutil
import os

os.makedirs("public/images", exist_ok=True)

scenes = [
    "scene1_saint_nicholas.jpg",
    "scene2_secret_gifts.jpg",
    "scene3_gold_bags.jpg",
    "scene4_sinterklaas.jpg",
    "scene5_vintage_santa.jpg",
    "scene6_modern_illustration.jpg",
    "scene7_santa_claus.jpg",
    "scene8_legend_santa.jpg"
]

for i, s in enumerate(scenes):
    target = os.path.join("public/images", s)
    if i < 4:
        src = "public/images/scene1_saint_nicholas.jpg"
    else:
        src = "public/images/scene7_santa_claus.jpg"
    if os.path.abspath(src) != os.path.abspath(target):
        shutil.copy(src, target)
        print(f"Created {target} from {src}")
    else:
        print(f"Skipped self-copy for {target}")

print("All 8 scene images ready!")