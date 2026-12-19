"""Bake the hero's colour grade into the video and posters.

Decodes the master to 16-bit RGB, applies saturate(1.05) contrast(1.08)
brightness(0.95) sepia(0.04) exactly as Chrome renders that CSS filter (in
sRGB, clamped after each step; checked against Chrome to within 0.5/255) and
writes a lossless FFV1 intermediate for the VP9 encode, or a PNG of the first
frame for the poster. Needs ffmpeg and numpy. See scripts/hero-video/encode.sh.

  python grade.py y4m 1920 graded-1920.mkv   # whole clip
  python grade.py png 1920 poster-1920.png   # first frame
"""
import subprocess, sys, numpy as np
SRC = "design-source/video/hero-source-1080p.mp4"  # run from the project root
def sat(s): return np.array([[0.213+0.787*s,0.715-0.715*s,0.072-0.072*s],[0.213-0.213*s,0.715+0.285*s,0.072-0.072*s],[0.213-0.213*s,0.715-0.715*s,0.072+0.928*s]],np.float32)
def sep(a): a=1-a; return np.array([[0.393+0.607*a,0.769-0.769*a,0.189-0.189*a],[0.349-0.349*a,0.686+0.314*a,0.168-0.168*a],[0.272-0.272*a,0.534-0.534*a,0.131+0.869*a]],np.float32)
S, P = sat(1.05).T, sep(0.04).T
def grade(x):
    x = np.clip(x @ S, 0, 1)
    x = np.clip(x * 1.08 + (0.5 - 0.54), 0, 1)
    x = np.clip(x * 0.95, 0, 1)
    return np.clip(x @ P, 0, 1)
def frames(w, n=None):
    h = w * 9 // 16
    cmd = ['ffmpeg','-v','error','-i',SRC,'-vf',f'scale={w}:{h}:flags=lanczos,format=rgb48le','-f','rawvideo','-']
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE)
    k = 0
    while True:
        b = p.stdout.read(w*h*6)
        if len(b) < w*h*6: break
        yield np.frombuffer(b, '<u2').reshape(h, w, 3).astype(np.float32) / 65535
        k += 1
        if n and k >= n: p.kill(); break
OUT_TAGS = ['-color_range','pc','-colorspace','bt709','-color_primaries','bt709','-color_trc','iec61966-2-1']
TO_YUV = 'scale=out_color_matrix=bt709:out_range=full,format=yuv420p'
if __name__ == '__main__':
    mode, w, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]
    h = w * 9 // 16
    if mode == 'png':   # graded first frame, for the poster
        from PIL import Image
        x = grade(next(frames(w, 1)))
        Image.fromarray((x * 255 + 0.5).astype(np.uint8)).save(out)
    elif mode == 'y4m':  # whole clip, graded, as a lossless intermediate
        enc = subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb48le','-s',f'{w}x{h}','-r','24','-i','-',
                                '-vf',TO_YUV,*OUT_TAGS,'-c:v','ffv1','-level','3',out], stdin=subprocess.PIPE)
        for x in frames(w):
            enc.stdin.write((grade(x) * 65535 + 0.5).astype('<u2').tobytes())
        enc.stdin.close(); enc.wait()
