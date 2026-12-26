import os
import urllib.request
import urllib.parse
import json
import time

os.makedirs("public/images", exist_ok=True)

API_URL = "https://commons.wikimedia.org/w/api.php"
HEADERS = {
    "User-Agent": "MeusShortsBot/1.0"
}

queries = [
    ("scene1_saint_nicholas.jpg", "Saint Nicholas icon"),
    ("scene2_secret_gifts.jpg", "Saint Nicholas anonymous gift gold"),
    ("scene3_gold_bags.jpg", "Saint Nicholas dowry three daughters"),
    ("scene4_sinterklaas.jpg", "Sinterklaas"),
    ("scene5_vintage_santa.jpg", "Saint Nicholas fresco church"),
    ("scene6_modern_illustration.jpg", "Father Christmas illustration"),
    ("scene7_santa_claus.jpg", "Thomas Nast Santa Claus"),
    ("scene8_legend_santa.jpg", "Santa Claus red suit"),
]


def search_with_retry(query, attempts=6):
    """Run the Commons search API, retrying when it is rate-limited/busy."""
    params = {
        "action": "query",
        "format": "json",
        "list": "search",
        "srsearch": query,
        "srnamespace": 6,
        "srlimit": 10,
    }
    search_url = f"{API_URL}?{urllib.parse.urlencode(params)}"
    for attempt in range(attempts):
        try:
            req = urllib.request.Request(search_url, headers=HEADERS)
            with urllib.request.urlopen(req) as response:
                data = json.loads(response.read().decode())
            if "error" in data and "busy" in data["error"].get("code", ""):
                print(f"  search busy, retrying ({attempt + 1}/{attempts})...")
                time.sleep(6)
                continue
            return data.get("query", {}).get("search", [])
        except Exception as e:
            print(f"  search error: {e}, retrying ({attempt + 1}/{attempts})...")
            time.sleep(6)
    return []


def get_wikimedia_image_url(query):
    search_results = search_with_retry(query)
    if not search_results:
        return None

    for result in search_results:
        title = result["title"]
        # Avoid PDFs / other non-image files
        if title.lower().endswith(('.jpg', '.jpeg', '.png')):
            params = {
                "action": "query",
                "format": "json",
                "prop": "imageinfo",
                "titles": title,
                "iiprop": "url",
                "iiurlwidth": 1280,  # Request a scaled thumbnail instead of the huge original
            }
            info_url = f"{API_URL}?{urllib.parse.urlencode(params)}"
            try:
                req = urllib.request.Request(info_url, headers=HEADERS)
                with urllib.request.urlopen(req) as info_response:
                    info_data = json.loads(info_response.read().decode())
                pages = info_data.get("query", {}).get("pages", {})
                for page_id in pages:
                    image_info = pages[page_id].get("imageinfo", [])
                    if image_info:
                        # thumburl is the scaled version; fall back to the original url
                        return image_info[0].get("thumburl") or image_info[0]["url"]
            except Exception as e:
                print(f"  imageinfo error: {e}")
    return None


for i, (filename, query) in enumerate(queries):
    target = os.path.join("public", "images", filename)
    # skip if already downloaded and large enough
    if os.path.exists(target) and os.path.getsize(target) > 20 * 1024:
        print(f"Skipping {filename} (already exists, {os.path.getsize(target) / 1024:.1f} KB)")
        continue

    print(f"Downloading {filename} for '{query}'...")

    url = get_wikimedia_image_url(query)
    if not url:
        print(f"No valid image found for {query}.")
        time.sleep(4)
        continue

    try:
        req = urllib.request.Request(url, headers=HEADERS)
        with urllib.request.urlopen(req) as response:
            content = response.read()
            size_bytes = len(content)
            size_kb = size_bytes / 1024
            if size_kb < 20:
                print(f"Warning: {filename} is only {size_kb:.1f} KB, needs > 20 KB. Skipping.")
                time.sleep(4)
                continue
            with open(target, 'wb') as out_file:
                out_file.write(content)
        print(f"Success: {filename} ({size_kb:.1f} KB)")
        time.sleep(4)  # Be nice to Wikimedia
    except Exception as e:
        print(f"Error downloading {filename}: {e}")
        time.sleep(4)

print("Image download process completed!")
