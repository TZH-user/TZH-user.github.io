"""从简历项目资料制作展示图。示例：python scripts/prepare-photos_UTF-8.py <项目资料目录>"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageOps

source = Path(sys.argv[1])
photos = source / "Acoustic_camera_Plate_thin_V1.3.0" / "实物图"
dest = Path(__file__).resolve().parents[1] / "public/assets"
resample = Image.Resampling.LANCZOS


def photo(path, width=1800):
    with Image.open(path) as original:
        img = ImageOps.exif_transpose(original).convert("RGB")
    img.thumbnail((width, width), resample)
    img.info.clear()
    return img


def conceal(img, rect):
    # 仅模糊送厂追溯码，保留器件位号及 PCB 细节。
    box = tuple(round(v * img.size[i % 2]) for i, v in enumerate(rect))
    img.paste(img.crop(box).filter(ImageFilter.GaussianBlur(12)), box)


def save(img, name, quality=85):
    if "--studio-only" in sys.argv and name not in {"covers/plate", "covers/poe"}:
        return
    img.save(dest / (name + ".webp"), "WEBP", quality=quality, method=5, exif=b"", xmp=b"")


def scaled(img, width):
    return img.resize((width, round(img.height * width / img.width)), resample)


def part(img, coords, ref):
    # 透明轮廓用于首页产品合照，项目内页保留原始拍摄视角。
    mask = Image.new("L", img.size)
    points = [(round(x * img.width / ref[0]), round(y * img.height / ref[1])) for x, y in coords]
    ImageDraw.Draw(mask).polygon(points, fill=255)
    out = img.convert("RGBA")
    out.putalpha(mask.filter(ImageFilter.GaussianBlur(0.9)))
    return out.crop(mask.getbbox())


array = photo(photos / "单阵列正面.jpg", 1980)
conceal(array, (0, .638, .055, .697))
controller = photo(photos / "FPGA主控-poe版.jpg", 2048)
conceal(controller, (.133, .585, .230, .621))
conceal(controller, (.150, .433, .175, .520))
save(array, "shots/acoustic-array", 88)
save(controller.crop((0, 352, 2048, 1324)), "shots/acoustic-controller", 88)
for filename, suffix, rect in [
    ("3d外壳完整装配.jpg", "housing", (.22, .175, .27, .25)),
    ("阵列+FPGA+移远rk3568.jpg", "assembly", None),
    ("阵列与摄像头组合背面.jpg", "camera", (.031,.611,.092,.679)),
    ("阵列背面.jpg", "reverse", None),
    ("阵列带fpc排线正面.jpg", "fpc", None),
]:
    im = photo(photos / filename, 1440)
    if rect:
        conceal(im, rect)
    save(im, "shots/acoustic-" + suffix)

# 保留两块实物板的真实器件和相对方向，组合展示不代表安装比例。
plate = array.convert("RGBA")
alpha = Image.new("L", plate.size, 255)
draw = ImageDraw.Draw(alpha)
u = plate.width / 1030
def opening(rect, radius=1):
    draw.rounded_rectangle([round(v*u) for v in rect], radius=round(radius*u), fill=0)
opening((474,453,576,556), 3)
opening((448,491,601,519), 13)
for x,y in [(32,7),(1013,20),(28,315),(1015,323),(30,750),(1015,689),(29,1000),(1012,996)]:
    opening((x-8,y-8,x+8,y+8),8)
plate.putalpha(alpha.filter(ImageFilter.GaussianBlur(1)))
ctl = part(controller, [(37,243),(79,243),(80,240),(120,241),(120,245),(1008,259),
    (1006,381),(1033,382),(1032,424),(1026,426),(1025,461),(1031,463),(1031,508),(1005,506),(1002,605),
    (494,596),(493,624),(467,624),(466,596),(454,596),(453,625),(350,625),(351,593),(276,591),
    (275,610),(257,610),(257,618),(234,618),(233,592),(211,591),(211,610),(146,609),(146,587),(30,581)],
    (1060,795))
# 新版首页使用两张独立透明实物图，以便切换板卡特写。
save(scaled(plate, 1240), "covers/plate", 89)
save(scaled(ctl, 1600), "covers/poe", 90)
if "--studio-only" in sys.argv:
    sys.exit(0)
hero = Image.new("RGBA", (1490,1080))
for im,w,angle,x,y in [(plate,885,10,325,0),(ctl,1060,-7,39,505)]:
    tile = scaled(im,w).rotate(angle, resample=Image.Resampling.BICUBIC,expand=True)
    shadow=Image.new("RGBA",hero.size)
    shadow.paste((0,0,0,210),(x+8,y+29,x+8+tile.width,y+29+tile.height),tile.getchannel("A"))
    hero.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(24)))
    hero.alpha_composite(tile,(x,y))
save(scaled(hero,1280),"covers/acoustic-pair",86)
save(ImageOps.fit(array,(1120,720),method=resample,centering=(.5,.48)),"covers/acoustic-detail",85)
power = photo(source / "低压电源/PCB实物图/正面.jpg", 1700)
conceal(power,(.121,.621,.322,.650))
save(ImageOps.fit(power,(1120,720),method=resample),"covers/power-detail",86)
for prefix, state in [("带载", "load"), ("空载", "idle")]:
    for polarity, rail in [("正","pos"),("负","neg")]:
        wave = photo(source / "低压电源/纹波测试" / (prefix+polarity+"电压纹波.jpg"), 1500)
        save(wave,"shots/ripple-"+state+"-"+rail,85)
