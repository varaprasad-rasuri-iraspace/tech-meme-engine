"""Generate PWA icons for Tech Meme Engine."""
from PIL import Image, ImageDraw, ImageFont
import os

OUTPUT_DIR = os.path.join(os.path.dirname(__file__), "..", "frontend", "public", "icons")

BG_COLOR = (10, 10, 10)
GREEN = (0, 255, 157)
CYAN = (0, 212, 255)
HEADER_BG = (30, 30, 30)
WINDOW_BG = (20, 20, 20)


def generate_icon(size: int, output_path: str):
    """Generate a terminal-style icon."""
    img = Image.new("RGB", (size, size), BG_COLOR)
    draw = ImageDraw.Draw(img)

    margin = size // 10

    # Terminal window
    draw.rounded_rectangle(
        [margin, margin, size - margin, size - margin],
        radius=size // 16,
        fill=WINDOW_BG,
        outline=GREEN,
        width=max(2, size // 100),
    )

    # Header bar
    header_h = size // 7
    draw.rectangle(
        [margin, margin, size - margin, margin + header_h],
        fill=HEADER_BG,
    )

    # Header dots
    dot_y = margin + header_h // 2
    dot_r = size // 50
    for i, color in enumerate([(255, 95, 86), (255, 189, 46), (39, 201, 63)]):
        cx = margin + size // 14 + i * (size // 12)
        draw.ellipse([cx - dot_r, dot_y - dot_r, cx + dot_r, dot_y + dot_r], fill=color)

    # Available width for text (with padding)
    text_area_left = margin + size // 20
    text_area_right = size - margin - size // 20
    max_text_width = text_area_right - text_area_left

    # Find font size that fits
    text = "> meme.generate()"
    font = None
    font_size = size // 8

    for path in ["C:\\Windows\\Fonts\\arialbd.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"]:
        try:
            font = ImageFont.truetype(path, font_size)
            break
        except Exception:
            continue
    if not font:
        font = ImageFont.load_default()

    # Shrink font until text fits
    while font_size > 8:
        bbox = draw.textbbox((0, 0), text, font=font)
        text_w = bbox[2] - bbox[0]
        if text_w <= max_text_width:
            break
        font_size -= 1
        for path in ["C:\\Windows\\Fonts\\arialbd.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"]:
            try:
                font = ImageFont.truetype(path, font_size)
                break
            except Exception:
                continue

    # Center vertically in content area
    content_top = margin + header_h + size // 20
    content_bottom = size - margin - size // 20
    bbox = draw.textbbox((0, 0), text, font=font)
    text_h = bbox[3] - bbox[1]
    text_w = bbox[2] - bbox[0]
    center_y = (content_top + content_bottom) // 2 - text_h // 2
    center_x = (size - text_w) // 2

    # Draw ">" in green, "meme.generate()" in cyan
    prompt = "> "
    prompt_bbox = draw.textbbox((0, 0), prompt, font=font)
    prompt_w = prompt_bbox[2] - prompt_bbox[0]

    draw.text((center_x, center_y), prompt, fill=GREEN, font=font)
    draw.text((center_x + prompt_w, center_y), "meme.generate()", fill=CYAN, font=font)

    img.save(output_path, "PNG")
    print(f"Generated: {output_path}")


if __name__ == "__main__":
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    generate_icon(192, os.path.join(OUTPUT_DIR, "icon-192.png"))
    generate_icon(512, os.path.join(OUTPUT_DIR, "icon-512.png"))
    print("Done!")
