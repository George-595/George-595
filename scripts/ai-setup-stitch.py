"""Stacks the two captures from ai-setup-capture.cjs into assets/ai-setup[-light].png."""
from PIL import Image

for s in ['dark', 'light']:
    a = Image.open(f'/tmp/shots/gh-map-{s}.png').convert('RGB')
    b = Image.open(f'/tmp/shots/gh-factory-{s}.png').convert('RGB')
    gap = 32
    im = Image.new('RGB', (max(a.width, b.width), a.height + gap + b.height), a.getpixel((1, 1)))
    im.paste(a, (0, 0))
    im.paste(b, (0, a.height + gap))
    im.save(f"assets/ai-setup{'' if s == 'dark' else '-light'}.png", optimize=True)
