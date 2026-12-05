import json, re, sys
from pathlib import Path
src, out_dir = sys.argv[1], sys.argv[2]
t = json.load(open(src))
FPS = t["fps"]
WPS = 2.4          # narration pace, words per second
LEAD = 0.3         # VO starts 0.3 s after shot start
TAIL = 0.4         # leave 0.4 s before the next shot
HOLD = 0.8         # caption lingers after the phrase ends
MAXL = 42

# Chinese reference translation, keyed by shot id (phrases align with English cues)
ZH = {
 "S01": ["在 CHI，成千上万的人共用一份日程——"],
 "S02": ["——但需求各不相同。", "楼梯、噪音、小字：", "这份日程不是为她设计的。"],
 "S04": ["CHI for All 是一款参会助手，你的无障碍需求会影响每一个页面。", "无需登录。"],
 "S05": ["这是 Lin，第一次参加 CHI 的博士生。", "设置只需四个简单步骤：", "名字和语言、身份、兴趣……"],
 "S06": ["……以及她自愿填写的无障碍需求。", "Lin 要避开楼梯，", "噪音会让她不堪重负，", "她还依赖字幕。", "这些只保存在她的设备上。"],
 "S07": ["现在每张场次卡片都会显示对她重要的无障碍图标——", "以黑色填充，并配有文字标签，不只靠颜色区分。"],
 "S08": ["Playful Bodies 场次嘈杂、有闪光、人很多。", "App 会准确标出她要求避开的内容。", "她仍然可以添加这个场次——", "App 只是提前提醒她。", "它提供信息，不替她做决定。"],
 "S09": ["推荐内容来自她的兴趣，", "并且只显示与她相关的无障碍图标。"],
 "S10": ["在不同楼层的两个场次之间，", "她的日程预留了约九分钟坐电梯，而不是六分钟，", "因为无障碍路线需要更长时间。", "点一下就能看到路线。"],
 "S12": ["从 123 室到 211 室的路线经过电梯——", "如果电梯 B 拥挤或停用，", "还有第二个选择。", "不用走楼梯，也不用猜。"],
 "S13": ["212 室没有无障碍通道，", "所以这个场次会提前被标出——", "而不是等她走到门口才发现。"],
 "S14": ["当一切让人难以承受时：", "安静房间、无障碍卫生间、哺乳室和祈祷室，", "都在地图上。"],
 "S16": ["每个页面上都有显示设置面板。", "一键切换大字号、高对比度、", "易读模式或更平静的界面——", "也可以细调字体，甚至用 OpenDyslexic。"],
 "S17": ["整个界面支持十六种语言，", "日期和时间按当地格式显示。", "切到阿拉伯语时，布局会变为从右到左。"],
 "S18": ["而且全部支持键盘和读屏软件操作。"],
 "S19": ["无障碍 FAQ 打开时已按她的需求筛选好。"],
 "S20": ["Ask CHI 能回答关于日程、房间和参会者的问题——", "每个回答都链接到它的来源。", "在公开网站上，它以明确标注的演示模式运行。"],
 "S21": ["没有账号，也没有服务器。", "她的资料、日程和设置都保存在她的浏览器里，", "App 不向任何第三方发送请求。", "它是开源的。"],
 "S22": ["CHI for All。", "为每一位参会者打造——", "现在就试试。"],
}

# Phrase splits: sentence ends, dashes, colons; then long phrases at commas
def phrases(vo):
    parts = re.split(r"(?<=[.:?!…])\s+|(?<=—)\s+(?=\S)", vo)
    res = []
    for p in parts:
        p = p.strip()
        if not p:
            continue
        res.append(p)
    return res

# Manual phrase plan per shot (keeps meaning units together, matches ZH list)
PLAN = {
 "S02": ["— but not the same needs.", "Stairs, noise, tiny text:", "the schedule wasn't built for her."],
 "S06": ["…and, if she wants, her access needs.", "Lin avoids stairs,", "gets overwhelmed by noise,", "and relies on captions.", "This stays on her device."],
 "S07": ["Now every session card shows the access icons that matter to her —", "filled in black, with labels, not colour alone."],
 "S09": ["Recommendations come from her interests,", "and only show the access icons that concern her."],
 "S10": ["Between two sessions on different floors,", "her plan allows about nine minutes by elevator instead of six,", "because step-free routes take longer.", "One tap gives directions."],
 "S12": ["The route from Room 123 to 211 goes by elevator —", "and if Elevator B is busy or out of service,", "there's a second option.", "No stairs, no guessing."],
 "S13": ["Room 212 has no step-free access,", "so this session is flagged before she gets there —", "not at the door."],
 "S14": ["And when it's all too much:", "quiet rooms, accessible restrooms, nursing and prayer rooms,", "all on the map."],
 "S16": ["The display panel is on every page.", "One tap for larger text, high contrast,", "easier reading or a calmer screen —", "or fine-tune the font, down to OpenDyslexic."],
 "S17": ["The whole interface comes in sixteen languages,", "with local dates and times.", "In Arabic, the layout flips right-to-left."],
 "S20": ["Ask CHI answers questions across the schedule, rooms and people —", "and every answer links back to its source.", "On the public site it runs in a clearly labelled demo mode."],
 "S21": ["There's no account and no server.", "Her profile, plan and settings stay in her browser,", "and the app makes no third-party requests.", "It's open source."],
 "S22": ["CHI for All.", "Built for every attendee —", "try it now."],
}

# Non-speech captions (closed captions describe meaningful sound)
SOUND = {
 "S03": "[paper crumples]",
 "S11": "[music swells]",
 "S15": "[music swells]",
}

def wrap(text):
    if len(text) <= MAXL:
        return [text]
    words = text.split()
    best = None
    for i in range(1, len(words)):
        a, b = " ".join(words[:i]), " ".join(words[i:])
        if len(a) <= MAXL and len(b) <= MAXL:
            score = abs(len(a) - len(b))
            if best is None or score < best[0]:
                best = (score, [a, b])
    assert best, text
    return best[1]

def ts(sec):
    ms = int(round(sec * 1000))
    h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f"{h:02}:{m:02}:{s:02},{ms:03}"

def nwords(p):
    return len(re.findall(r"[A-Za-z0-9']+", p))

cues = []  # (start, end, en, zh, shot)
timed_shots = {s["id"] for s in t["shots"] if "caption_cues" in s}
for s in t["shots"]:
    a = s["from_frame"] / FPS
    b = (s["from_frame"] + s["duration_frames"]) / FPS
    sid = s["id"]
    if sid in timed_shots:
        previous_end = 0
        for entry in s["caption_cues"]:
            start = entry["start_frame"]
            end = entry["end_frame"]
            assert previous_end <= start < end <= s["duration_frames"], (sid, entry)
            cues.append([a + start / FPS, a + end / FPS, entry["en"], entry["zh"], sid])
            previous_end = end
        continue
    if sid in SOUND:
        cues.append([a + 0.1, a + 1.8, SOUND[sid], SOUND[sid].replace("light acoustic music", "轻快的木吉他音乐").replace("paper crumples", "纸团揉皱声").replace("music swells", "音乐渐强"), sid])
    vo = s["voiceover"].strip()
    if not vo:
        continue
    ps = PLAN.get(sid) or phrases(vo)
    assert " ".join(ps).replace(" ", "") == vo.replace(" ", ""), (sid, ps, vo)
    zh = ZH[sid]; assert len(zh) == len(ps), (sid, len(zh), len(ps))
    durs = [max(1.2, nwords(p) / WPS) for p in ps]
    start0 = a + LEAD + (1.8 if sid in SOUND else 0)
    window = (b - TAIL) - start0
    speech = sum(durs)
    if speech + 0.15 * (len(ps) - 1) > window:   # tight shot: speak faster to fit
        k = (window - 0.15 * (len(ps) - 1)) / speech
        durs = [d * k for d in durs]; speech = sum(durs)
    gap = max(0.25, (window - speech) / len(ps)) if window > speech else 0.15
    gap = min(gap, 1.5)   # natural pauses, not dead air
    cur = start0
    for p, d, z in zip(ps, durs, zh):
        cues.append([cur, cur + d, p, z, sid])
        cur += d + gap
    if cur - gap > b - 0.05:
        print("WARN overrun", sid, round(cur - gap - b, 2), file=sys.stderr)

# hold captions a little after speech, never overlapping next cue
for i, c in enumerate(cues):
    if c[4] in timed_shots:
        continue
    nxt = cues[i + 1][0] if i + 1 < len(cues) else c[1] + HOLD
    c[1] = min(c[1] + HOLD, nxt - 0.05)

def write_srt(path, idx, transform=lambda x: x):
    with open(path, "w") as f:
        for n, c in enumerate(cues, 1):
            f.write(f"{n}\n{ts(c[0])} --> {ts(c[1])}\n" + "\n".join(transform(c[idx])) + "\n\n")

write_srt(f"{out_dir}/captions_en.srt", 2, wrap)
write_srt(f"{out_dir}/captions_zh.srt", 3, lambda z: [z])

# report
mx = max(len(l) for c in cues for l in wrap(c[2]))
cps = max(len(c[2]) / (c[1] - c[0]) for c in cues)
print("cues", len(cues), "max line", mx, "max cps", round(cps, 1))
if not timed_shots:
    json.dump(cues, open(f"{out_dir}/.cues.json", "w"), ensure_ascii=False)
else:
    def script_time(seconds):
        minutes, milliseconds = divmod(round(seconds * 1000), 60_000)
        sec, ms = divmod(milliseconds, 1000)
        return f"{minutes}:{sec:02}.{ms:03}"

    notes = [
        "# CHI for All · 三分钟录音稿与字幕", "",
        f'时间轴为 {t["duration"]}、{len(t["shots"])} 个镜头。英文栏可直接用作录音提词，中文用于审稿和第二条字幕轨。开场沿用现有试听版的时间，后续是新旁白的预排时间。', "",
        "[拍摄脚本](remotion/BRIEF.md#5-三分钟拍摄与剪辑脚本) · [英文字幕](captions_en.srt) · [中文字幕](captions_zh.srt)", "",
        "| 成片起止 | 镜头 | English | 中文 |",
        "|---|---|---|---|",
    ]
    notes.extend(f"| {script_time(a)}–{script_time(b)} | {sid} | {en} | {zh} |" for a, b, en, zh, sid in cues)
    notes.extend([
        "", "## 更新", "",
        "实际旁白录好后，在 `remotion/timeline.json` 校准每句的起止帧，再重新生成字幕。产品名、画面批注和结尾网址由 Remotion 排版。",
        "", "```bash", "python3 src/gen_subs.py remotion/timeline.json .", "```", "",
    ])
    Path(out_dir, "SUBTITLES.md").write_text("\n".join(notes), encoding="utf-8")
