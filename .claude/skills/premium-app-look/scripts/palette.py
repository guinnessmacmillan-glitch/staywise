#!/usr/bin/env python3
"""Measure the colours of a screenshot. Needs Pillow (pip install pillow).

  python3 palette.py shot.png
  python3 palette.py shot.png --accent "#ffc21f"
  python3 palette.py shot.png --crop 0,60,390,700     left,top,right,bottom in pixels
"""
import argparse
import colorsys

from PIL import Image


def rgb(text):
    text = text.lstrip('#')
    if len(text) != 6:
        raise argparse.ArgumentTypeError('use a colour like #ffc21f')
    return tuple(int(text[i:i + 2], 16) for i in (0, 2, 4))


def box(text):
    parts = tuple(int(v) for v in text.split(','))
    if len(parts) != 4 or parts[0] >= parts[2] or parts[1] >= parts[3]:
        raise argparse.ArgumentTypeError('use left,top,right,bottom')
    return parts


def hsv(c):
    return colorsys.rgb_to_hsv(*(v / 255 for v in c))


def measure(image, accent=None, colours=10):
    """Returns (main colours with shares, strongly coloured share, accent share)."""
    image = image.convert('RGB')
    image.thumbnail((400, 900), Image.NEAREST)
    counts = image.getcolors(image.width * image.height)
    total = image.width * image.height
    small = image.quantize(colours, method=Image.Quantize.MEDIANCUT)
    table = small.getpalette()
    main = sorted(((n / total, tuple(table[i * 3:i * 3 + 3])) for n, i in small.getcolors()), reverse=True)

    vivid = near = 0
    target = hsv(accent) if accent else None
    for n, c in counts:
        h, s, v = hsv(c)
        if s > .45 and v > .35:
            vivid += n
        if target:
            gap = min(abs(h - target[0]), 1 - abs(h - target[0]))
            if gap < .035 and s > target[1] * .6 and v > target[2] * .6:
                near += n
    return main, vivid / total, near / total if target else None


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('image')
    p.add_argument('--accent', type=rgb)
    p.add_argument('--crop', type=box)
    a = p.parse_args()
    image = Image.open(a.image)
    if a.crop:
        image = image.crop(a.crop)
    colours, vivid, near = measure(image, a.accent)
    for share, c in colours:
        print(f"#{'%02X%02X%02X' % c}  {share:6.1%}  {'strong' if hsv(c)[1] > .45 and hsv(c)[2] > .35 else 'quiet'}")
    print(f'\nStrongly coloured: {vivid:.1%}')
    if near is not None:
        print(f'Accent: {near:.1%}')
        if vivid - near > .08:
            print('Other strong colours compete with the accent. Quieten them, or crop out artwork and measure again.')


if __name__ == '__main__':
    main()
