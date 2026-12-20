"""从 10 通道移植回归目录提取网页示例。仅再生成数据时需要本机 SciPy。"""
from pathlib import Path
import json
import sys

from scipy.io import loadmat

source = Path(sys.argv[1])
target = Path(__file__).resolve().parents[1] / 'src/lib/data/acoustic-trace_UTF-8.json'


def pcm_rows(name):
    return [[int(v) for v in line.split()] for line in (source / name).read_text().splitlines()]


# 对应 step2_cases.m 的 BITTRUE 用例。CH6 输入为 2 kHz，计数从零开始。
bits = loadmat(source / 'bittrue_bits_m.mat')['bits_m']
rtl = pcm_rows('rtl_bittrue.txt')
gold = pcm_rows('expected_bittrue.txt')
if bits.shape != (256000, 10) or len(rtl) != 2000 or rtl[1:] != gold[:1999]:
    raise ValueError('回归数据或 RTL 相对偏移与备份记录不符')

# 取稳态窗口。输入和输出按同一采样周期展示，保留滤波器的群延迟。
start, length, channel = 224, 32, 6
clip = {'start': start, 'channel': channel, 'pcm': rtl[start + 1:start + length + 1],
        'pdm': [''.join(map(str, row)) for row in
                bits[start * 128:(start + length) * 128, channel].astype(int).reshape(length, 128)]}
if any(len(row) != 128 or set(row) - {'0', '1'} for row in clip['pdm']):
    raise ValueError('PDM 必须为一位二进制数据')
target.write_text(json.dumps(clip, separators=(',', ':')) + '\n', encoding='utf-8', newline='\n')
print(target, length, 'ticks')
