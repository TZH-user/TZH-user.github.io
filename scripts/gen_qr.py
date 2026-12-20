#!/usr/bin/env python3
"""生成简历二维码。

用法：
    python scripts/gen_qr.py                                # 默认指向 GitHub Pages
    python scripts/gen_qr.py https://xxx.edgeowner.app/     # EdgeOne 上线后换 URL 重新生成

输出：F:\\Zcode\\GitHub\\qrcode\\ 下的高清 PNG（印刷级，纠错 H）。
"""
import sys
from pathlib import Path

import qrcode
from qrcode.constants import ERROR_CORRECT_H

DEFAULT_URL = "https://tzh-user.github.io/"
OUT_DIR = Path(r"F:\Zcode\GitHub\qrcode")


def main() -> None:
    url = sys.argv[1] if len(sys.argv) > 1 else DEFAULT_URL
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    qr = qrcode.QRCode(
        version=None,  # 自动按内容选最小版本
        error_correction=ERROR_CORRECT_H,  # 30% 纠错，印刷/磨损安全
        box_size=24,  # 每模块像素：打印 2cm 见方仍清晰可扫
        border=4,  # 标准静区
    )
    qr.add_data(url)
    qr.make(fit=True)

    img = qr.make_image(fill_color="black", back_color="white")
    out = OUT_DIR / "portfolio-qr.png"
    img.save(out)

    print(f"URL : {url}")
    print(f"输出 : {out}")
    print(f"尺寸 : {img.size[0]}x{img.size[1]} px (纠错 H, border 4)")
    print("提示 : 简历上二维码旁建议印一行短网址，方便手动输入；印刷宽度 >= 2cm。")


if __name__ == "__main__":
    main()
