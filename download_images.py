import shutil
import os

os.makedirs("public/images", exist_ok=True)

# Copy scene1 and scene7 to cover all 8 scene files required by ModernViralShort.tsx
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

# Use scene1 for 1-4 and scene7 for 5-8
for i, s in enumerate(scenes):
    target = os.path.join("public/images", s)
    src = "public/images/scene1_saint_nicholas.jpg" if i < 4 else "public/images/scene7_santa_claus.jpg"
    shutil.copy(src, target)
    print(f"Created {target} from {src}")

print("All 8 scene images ready!")
