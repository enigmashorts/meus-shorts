import os
import urllib.request
import urllib.parse

os.makedirs("public/images", exist_ok=True)

queries = [
    ("scene1_saint_nicholas.jpg", "saint nicholas historical bishop icon painting portrait"),
    ("scene2_secret_gifts.jpg", "secret gift giving medieval village night historical art"),
    ("scene3_gold_bags.jpg", "bags of gold coins medieval treasure chest historical illustration"),
    ("scene4_sinterklaas.jpg", "sinterklaas traditional dutch holiday vintage painting"),
    ("scene5_vintage_santa.jpg", "vintage santa claus old illustration green coat 19th century"),
    ("scene6_modern_illustration.jpg", "classic santa claus painting warm cozy holiday illustration"),
    ("scene7_santa_claus.jpg", "santa claus red suit portrait high quality digital art"),
    ("scene8_legend_santa.jpg", "legendary santa claus magical christmas night glowing lights")
]

for filename, query in queries:
    target = os.path.join("public/images", filename)
    encoded_query = urllib.parse.quote(query)
    url = f"https://image.pollinations.ai/prompt/{encoded_query}?width=1080&height=1920&nologo=true"
    print(f"Downloading {filename} for query: '{query}'...")
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req) as response, open(target, 'wb') as out_file:
            out_file.write(response.read())
        print(f"Successfully downloaded {filename}")
    except Exception as e:
        print(f"Error downloading {filename}: {e}")

print("All 8 images downloaded successfully!")
