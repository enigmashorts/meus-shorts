import urllib.request
import json
import urllib.parse
import os

headers = {
    'User-Agent': 'MeusShortsBot/1.0 (educational content project)'
}

def get_image_info(title):
    params = urllib.parse.urlencode({
        'action': 'query',
        'format': 'json',
        'titles': title,
        'prop': 'imageinfo',
        'iiprop': 'url|size'
    })
    url = f'https://commons.wikimedia.org/w/api.php?{params}'
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req) as resp:
        data = json.loads(resp.read().decode())
    pages = data.get('query', {}).get('pages', {})
    for page_id, page_data in pages.items():
        if 'imageinfo' in page_data:
            img_url = page_data['imageinfo'][0]['url']
            size = page_data['imageinfo'][0].get('size', 0)
            return img_url, size
    return None, 0

def download_image(title, img_url, filepath):
    try:
        req = urllib.request.Request(img_url, headers=headers)
        with urllib.request.urlopen(req) as resp:
            content = resp.read()
        with open(filepath, 'wb') as f:
            f.write(content)
        actual_size = len(content)
        print(f"  Downloaded to: {filepath} ({actual_size} bytes)")
        if actual_size > 20000:
            print(f"  ✓ File > 20KB OK")
        else:
            print(f"  ✗ File too small (< 20KB)")
    except Exception as e:
        print(f"  ✗ Download error: {e}")

# Search for heist-related images too
def search_images(term):
    print(f"\nSearching for: {term}")
    params = urllib.parse.urlencode({
        'action': 'query',
        'format': 'json',
        'list': 'search',
        'srsearch': term,
        'srlimit': 5,
        'srnamespace': 6
    })
    url = f'https://commons.wikimedia.org/w/api.php?{params}'
    print(f"  API URL: {url}")

    req = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(req) as resp:
            data = json.loads(resp.read().decode())
        search_results = data.get('query', {}).get('search', [])
        for result in search_results:
            title = result.get('title')
            print(f"    Found: {title}")

            img_url, size = get_image_info(title)
            if img_url:
                print(f"      Image URL: {img_url}")
                print(f"      Size: {size}")

                clean_title = title.replace('File:', '').replace(' ', '_').replace(',', '').replace("'", '')
                filepath = os.path.join("public/images", f"{clean_title}.jpg")

                if size > 20000:
                    download_image(title, img_url, filepath)
                    break  # Only download first valid result per search term
            else:
                print(f"      ✗ No image info")
    except Exception as e:
        print(f"  ✗ API error for {term}: {e}")

# Download Mona Lisa images
filenames = [
    "File:Mona Lisa.jpg",
    "File:Mona Lisa in the Louvre.jpg",
    "File:Leonardo da Vinci - Mona Lisa (Louvre, Paris).jpg",
]

for title in filenames:
    print(f"\nDownloading {title}...")
    img_url, size = get_image_info(title)
    if img_url:
        print(f"  URL: {img_url}")
        print(f"  Size: {size}")
        clean_title = title.replace('File:', '').replace(' ', '_').replace(',', '').replace("'", '')
        filepath = os.path.join("public/images", f"{clean_title}.jpg")
        download_image(title, img_url, filepath)
    else:
        print(f"  Could not get info for {title}")

# Search for heist-related images
search_images("Mona Lisa heist")
search_images("Louvre theft")
search_images("Peruggia")

# Final verification
print("\n=== Final image files in public/images/ ===")
for f in sorted(os.listdir("public/images")):
    filepath = os.path.join("public/images", f)
    size = os.path.getsize(filepath)
    print(f"  {f}: {size} bytes ({size > 20000 and 'OK' or 'SMALL'})")