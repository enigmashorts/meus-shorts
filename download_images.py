import os
import urllib.request
import urllib.parse
import json
import time

os.makedirs("public", exist_ok=True)

API_URL = "https://commons.wikimedia.org/w/api.php"
HEADERS = {
    "User-Agent": "MeusShortsBot/1.0"
}

queries = [
    ("scene1_saint_nicholas.jpg", "Saint Nicholas bishop painting"),
    ("scene2_secret_gifts.jpg", "Medieval village night snow painting"),
    ("scene3_gold_bags.jpg", "Gold coins treasure chest painting"),
    ("scene4_sinterklaas.jpg", "Christmas stockings fireplace vintage"),
    ("scene5_vintage_santa.jpg", "Sinterklaas traditional Dutch painting"),
    ("scene6_modern_illustration.jpg", "Father Christmas green coat Victorian"),
    ("scene7_santa_claus.jpg", "Thomas Nast Santa Claus illustration"),
    ("scene8_legend_santa.jpg", "Vintage Santa Claus red suit painting"),
]

def get_wikimedia_image_url(query):
    params = {
        "action": "query",
        "format": "json",
        "list": "search",
        "srsearch": query,
        "srnamespace": 6,
        "srlimit": 5 # Get more results to find a valid image
    }
    search_url = f"{API_URL}?{urllib.parse.urlencode(params)}"

    try:
        req = urllib.request.Request(search_url, headers=HEADERS)
        with urllib.request.urlopen(req) as response:
            data = json.loads(response.read().decode())
            search_results = data.get("query", {}).get("search", [])
            if not search_results:
                return None

            for result in search_results:
                title = result["title"]
                # Avoid PDFs
                if title.lower().endswith(('.jpg', '.jpeg', '.png')):
                    params = {
                        "action": "query",
                        "format": "json",
                        "prop": "imageinfo",
                        "titles": title,
                        "iiprop": "url"
                    }
                    info_url = f"{API_URL}?{urllib.parse.urlencode(params)}"
                    req = urllib.request.Request(info_url, headers=HEADERS)
                    with urllib.request.urlopen(req) as info_response:
                        info_data = json.loads(info_response.read().decode())
                        pages = info_data.get("query", {}).get("pages", {})
                        for page_id in pages:
                            image_info = pages[page_id].get("imageinfo", [])
                            if image_info:
                                return image_info[0]["url"]
    except Exception as e:
        print(f"Error searching for {query}: {e}")
    return None

for i, (filename, query) in enumerate(queries):
    target = os.path.join("public", filename)
    print(f"Downloading {filename} for '{query}'...")

    url = get_wikimedia_image_url(query)
    if not url:
        print(f"No valid image found for {query}.")
        if i < len(queries) - 1:
            time.sleep(5)
        continue

    try:
        req = urllib.request.Request(url, headers=HEADERS)
        with urllib.request.urlopen(req) as response:
            content = response.read()
            size_bytes = len(content)
            size_kb = size_bytes / 1024
            if size_kb < 20:
                print(f"Warning: {filename} is only {size_kb:.1f} KB, needs > 20 KB. Skipping.")
                if i < len(queries) - 1:
                    time.sleep(5)
                continue
            with open(target, 'wb') as out_file:
                out_file.write(content)
        print(f"Success: {filename} ({size_kb:.1f} KB)")
        if i < len(queries) - 1:
            time.sleep(5) # Be nice to Wikimedia
    except Exception as e:
        print(f"Error downloading {filename}: {e}")
        if i < len(queries) - 1:
            time.sleep(5)

print("Image download process completed!")