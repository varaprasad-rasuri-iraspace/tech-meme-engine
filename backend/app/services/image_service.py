from PIL import Image, ImageDraw, ImageFont
import requests
from io import BytesIO


def load_font(size):
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
        "/usr/share/fonts/truetype/freefont/FreeSansBold.ttf",
        "/usr/share/fonts/truetype/msttcorefonts/Impact.ttf",
        "C:\\Windows\\Fonts\\impact.ttf",
        "C:\\Windows\\Fonts\\arialbd.ttf",
        "impact.ttf",
    ]
    for path in candidates:
        try:
            return ImageFont.truetype(path, size)
        except Exception:
            continue
    return ImageFont.load_default()


def wrap_text(text, font, max_width, draw):
    words = text.split()
    lines = []
    current = ""
    for word in words:
        test = (current + " " + word).strip()
        bbox = draw.textbbox((0, 0), test, font=font)
        if bbox[2] <= max_width:
            current = test
        else:
            if current:
                lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines


def draw_text_block(draw, lines, font, center_x, start_y, direction, image_height):
    bbox_sample = draw.textbbox((0, 0), "Ag", font=font)
    line_height = (bbox_sample[3] - bbox_sample[1]) + 6
    outline = max(2, (bbox_sample[3] - bbox_sample[1]) // 10)

    if direction == "down":
        positions = [start_y + i * line_height for i in range(len(lines))]
    else:
        positions = [start_y - (len(lines) - 1 - i) * line_height for i in range(len(lines))]

    for line, y in zip(lines, positions):
        y = max(line_height, min(image_height - line_height, y))
        for dx in range(-outline, outline + 1):
            for dy in range(-outline, outline + 1):
                if dx != 0 or dy != 0:
                    draw.text((center_x + dx, y + dy), line, font=font, fill="black", anchor="mm")
        draw.text((center_x, y), line, font=font, fill="white", anchor="mm")


def _apply_text(image: Image.Image, top_text: str, bottom_text: str, output_path: str):
    draw = ImageDraw.Draw(image)
    width, height = image.size

    font_size = max(20, min(36, int(width * 0.04)))
    font = load_font(font_size)
    max_text_width = int(width * 0.90)
    padding = font_size + 10
    center_x = width / 2

    if top_text:
        lines = wrap_text(top_text.upper(), font, max_text_width, draw)
        draw_text_block(draw, lines, font, center_x, padding, "down", height)

    if bottom_text:
        lines = wrap_text(bottom_text.upper(), font, max_text_width, draw)
        draw_text_block(draw, lines, font, center_x, height - padding, "up", height)

    image.save(output_path)
    return output_path


def generate_meme(template_path: str, top_text: str, bottom_text: str, output_path: str):
    if template_path.startswith('http://') or template_path.startswith('https://'):
        response = requests.get(template_path, timeout=10)
        response.raise_for_status()
        image = Image.open(BytesIO(response.content))
    else:
        image = Image.open(template_path)
    return _apply_text(image, top_text, bottom_text, output_path)


def generate_meme_from_bytes(image_bytes: bytes, top_text: str, bottom_text: str, output_path: str):
    """Generate a meme from raw uploaded image bytes."""
    image = Image.open(BytesIO(image_bytes))
    # Convert to RGB to ensure PNG save works for all input formats
    if image.mode not in ("RGB", "RGBA"):
        image = image.convert("RGB")
    return _apply_text(image, top_text, bottom_text, output_path)
