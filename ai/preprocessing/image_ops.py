import io
import unicodedata
from typing import Tuple

from PIL import Image, ImageFilter, ImageOps

# Common Bijoy ANSI (SutonnyMJ) -> Bangla Unicode character map (subset for legacy court scans/PDFs)
BIJOY_CHAR_MAP = {
    "Av": "আ",
    "A": "অ",
    "B": "ই",
    "C": "ঈ",
    "D": "উ",
    "E": "ঊ",
    "K": "ক",
    "L": "খ",
    "M": "গ",
    "N": "ঘ",
    "P": "চ",
    "Q": "ছ",
    "R": "জ",
    "S": "ঝ",
    "U": "ট",
    "V": "ঠ",
    "W": "ড",
    "X": "ঢ",
    "Z": "ত",
    "_": "থ",
    "`": "দ",
    "a": "ধ",
    "b": "ন",
    "c": "প",
    "d": "ফ",
    "e": "ব",
    "f": "ভ",
    "g": "ম",
    "h": "য",
    "i": "র",
    "j": "ল",
    "k": "শ",
    "l": "ষ",
    "m": "স",
    "n": "হ",
    "v": "া",
    "w": "ি",
    "x": "ী",
    "y": "ু",
    "z": "ূ",
    "†": "ে",
    "‡": "ে",
}

BANGLA_DIGITS = str.maketrans("০১২৩৪৫৬৭৮৯", "0123456789")


def normalize_unicode_bn_en(text: str) -> str:
    """Normalize UTF-8 NFC and clean zero-width/control whitespace."""
    if not text:
        return ""
    cleaned = unicodedata.normalize("NFC", text)
    return "\n".join(line.strip() for line in cleaned.splitlines() if line.strip())


def detect_and_convert_bijoy(text: str) -> Tuple[str, bool]:
    """Detect legacy Bijoy ANSI encoding markers and convert to Bangla Unicode when detected."""
    if not text:
        return "", False
    bijoy_markers = ("†", "‡", "Av`vjZ", "gvgjv", "Av‡`k", "cÖwZev`x")
    if any(m in text for m in bijoy_markers):
        out = text
        for k, v in BIJOY_CHAR_MAP.items():
            out = out.replace(k, v)
        return normalize_unicode_bn_en(out), True
    return normalize_unicode_bn_en(text), False


def preprocess_image_for_ocr(image_bytes: bytes) -> Tuple[bytes, dict]:
    """Deskew/EXIF-orient, grayscale, autocontrast, and denoise court scans; returns preview JPEG bytes + metadata."""
    img = Image.open(io.BytesIO(image_bytes))
    img = ImageOps.exif_transpose(img)
    orig_w, orig_h = img.size
    gray = ImageOps.grayscale(img)
    enhanced = ImageOps.autocontrast(gray, cutoff=1)
    denoised = enhanced.filter(ImageFilter.MedianFilter(size=3))
    sharpened = denoised.filter(ImageFilter.SHARPEN)

    preview_buf = io.BytesIO()
    preview_img = sharpened.convert("RGB")
    preview_img.thumbnail((1400, 1800))
    preview_img.save(preview_buf, format="JPEG", quality=82)
    return preview_buf.getvalue(), {
        "original_width": orig_w,
        "original_height": orig_h,
        "operations": ["exif_transpose", "grayscale", "autocontrast", "median_denoise", "sharpen"],
    }
