"""Send preview sheets of the runner's stills back as check-run text (nothing is stored in the repository)."""
import base64, glob, io, json, os, subprocess, sys, time
from PIL import Image

files = sorted(glob.glob(sys.argv[1] + "/still_*.png"))
for k in range(0, len(files), 8):
    sheet = Image.new("RGB", (1440, 1280), "white")
    for i, f in enumerate(files[k:k + 8]):
        sheet.paste(Image.open(f).convert("RGB").resize((360, 640), Image.LANCZOS), (i % 4 * 360, i // 4 * 640))
    for q in range(84, 30, -6):
        b = io.BytesIO()
        sheet.save(b, "JPEG", quality=q, optimize=True)
        s = base64.b64encode(b.getvalue()).decode()
        if len(s) <= 190000:
            break
    for n in range(0, len(s), 64000):
        body = {"name": f"preview-{os.environ.get('TOPIC', 'x').replace('-', '_')}_{k // 8}-{n // 64000}", "head_sha": os.environ["GITHUB_SHA"], "status": "completed",
                "conclusion": "neutral", "output": {"title": "preview", "summary": "stills", "text": s[n:n + 64000]}}
        subprocess.run(["gh", "api", f"repos/{os.environ['GITHUB_REPOSITORY']}/check-runs", "--input", "-", "--silent"],
                       input=json.dumps(body), text=True, check=True)
        time.sleep(2)
