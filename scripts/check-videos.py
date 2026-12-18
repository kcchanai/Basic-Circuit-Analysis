"""Check the textbook controls without generating repeated YouTube views.
Pass --oembed to check public embed availability and channel ownership too.
"""
import argparse
import json
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import quote, urljoin, urlparse, parse_qs
from urllib.request import urlopen

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
CLIPS = json.loads((ROOT / 'site/assets/videos/index.json').read_text('utf8'))
PLAYLIST = 'https://www.youtube.com/playlist?list=PLOwHQTrtBDe4'
WALKTHROUGH_PLAYLIST = 'https://www.youtube.com/playlist?list=PLAyEfXC6FcNk'
WALKTHROUGHS = ['first-reading', 'nodes', 'meshes', 'thevenin', 'op-amp', 'rc-cursors', 'aladdin']


@contextmanager
def serve(base):
    if base:
        yield base.rstrip('/') + '/'
        return

    class Handler(SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass

    handler = partial(Handler, directory=str(ROOT / 'docs'))
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            yield f'http://127.0.0.1:{server.server_port}/'
        finally:
            server.shutdown()


def check_metadata(clip):
    video = clip['youtube']
    watch = 'https://www.youtube.com/watch?v=' + video
    with urlopen('https://www.youtube.com/oembed?url=' + quote(watch, safe='') + '&format=json', timeout=20) as r:
        result = json.load(r)
    assert result['author_url'].lower() == 'https://www.youtube.com/@aaronhanai1941', result['author_url']
    assert video in result['html'] and 'ece 211' in result['title'].lower(), result['title']


# A deterministic playback clock exercises every jump and our own captions.
# Neither the remote player nor the API loads in this test.
TEST_API = """
window.YT = {
  PlayerState: { PLAYING: 1, ENDED: 0 },
  Player: function (frame, { events }) {
    const start = Number(new URL(frame.src).searchParams.get('start'));
    const update = data => events.onStateChange({ target: this, data });
    this.time = start;
    this.state = 1;
    this.getCurrentTime = () => this.time;
    this.getPlayerState = () => this.state;
    this.playVideo = () => update(this.state = 1);
    this.pauseVideo = () => update(this.state = 2);
    this.seekTo = t => { this.time = t; };
    this.destroy = () => frame.remove();
    this.fail = () => events.onError({ target: this, data: 101 });
    window.lessonClock = this;
    events.onReady({target: this});
    update(1);
  }
};
window.onYouTubeIframeAPIReady();
"""


def run(browser, base, width, shots, only=None):
    page = browser.new_page(viewport={"width": width, "height": 920}, reduced_motion="reduce")
    page.set_default_timeout(13000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.route("https://www.youtube.com/iframe_api",
               lambda r: r.fulfill(content_type="application/javascript", body=TEST_API))
    page.route("https://www.youtube-nocookie.com/embed/**",
               lambda r: r.fulfill(content_type="text/html", body="<p>Test player</p>"))
    page.goto(urljoin(base, "index.html"))
    page.locator('a[href="study-guide.html#videos"]').click()
    menu = page.locator("#videos")
    expect(menu.locator(f'a[href="{PLAYLIST}"]')).to_have_count(1)
    expect(menu.locator(f'a[href="{WALKTHROUGH_PLAYLIST}"]')).to_have_count(1)
    assert menu.locator('a.video-index-item:not([data-break])').evaluate_all(
        'cards=>cards.map(card=>card.hash)') == ['#video-' + key for key in WALKTHROUGHS]
    expect(menu.locator(".video-index-item")).to_have_count(len(CLIPS))
    stories = [c for c in CLIPS if c["id"] not in WALKTHROUGHS]
    expect(menu.locator(".video-index-item[data-break]")).to_have_count(len(stories))
    # Check the library against the chapter's actual list of published stories.
    viewing_order = {}
    for chapter in range(1, 9):
        cards = menu.locator(f'a.video-index-item[data-break][href*="textbook/{chapter:02d}-"]')
        expected = [c for c in stories if f"-ch{chapter:02d}-" in c["slug"]]
        assert len(expected) >= 2
        expect(cards).to_have_count(len(expected))
        styles = cards.evaluate_all("cards=>cards.map(c=>c.dataset.break)")
        if chapter == 4:
            # Both the shared resistor and the source constraints use paired comic panels.
            assert styles == ["cyberpunk", "motion-comic", "anime", "motion-comic", "blender", "pixel", "cyberpunk"]
        else:
            assert len(set(styles)) == len(expected)
        viewing_order[chapter] = cards.evaluate_all("cards=>cards.map(c=>c.hash)")
        if chapter == 1:
            assert viewing_order[chapter] == ["#video-probe-swap", "#video-thousand-times", "#video-battery-trial", "#video-radio-message"]
        if chapter == 2:
            assert viewing_order[chapter] == ["#video-four-drawings", "#video-missing-milliamp", "#video-twelve-volts", "#video-puppet-master", "#video-reading-the-diamond"]
            assert styles == ["motion-comic", "pixel", "blender", "cyberpunk", "anime"]
        if chapter == 3:
            ids = cards.evaluate_all("cards=>cards.map(c=>c.hash)")
            assert ids[:4] == ["#video-circuit-disguise", "#video-which-branch", "#video-sensor-mystery", "#video-choose-the-recorder"]
        if chapter == 4:
            ids = cards.evaluate_all("cards=>cards.map(c=>c.hash)")
            assert ids == ["#video-how-many-node-equations", "#video-two-arrows", "#video-moving-ground", "#video-source-between-unknowns", "#video-same-load", "#video-circuit-illusion", "#video-load-see"]
        if chapter == 5:
            assert viewing_order[chapter] == [
                "#video-equate-inputs", "#video-output-direction", "#video-impossible-elevator",
                "#video-sensor-rescue", "#video-two-sensors",
            ]
            assert styles == ["cyberpunk", "motion-comic", "anime", "retro-vector", "cel"]
        if chapter == 6:
            # The teaching sequence is 6.1, 6.4, 6.3, 6.2.
            assert viewing_order[chapter] == [
                "#video-slope-current", "#video-frozen-switch", "#video-energy-deposit", "#video-coil-returns-energy",
            ]
            assert styles == ["retro-vector", "pixel", "steampunk-airship", "blender"]
        if chapter == 7:
            assert viewing_order[chapter] == [
                "#video-switching-snapshots", "#video-two-ways-to-decay", "#video-impatient-robot",
                "#video-coil-voltage", "#video-memory-machine",
            ]
            assert styles == ["motion-comic", "cyberpunk", "anime", "steampunk-airship", "retro-vector"]
        if chapter == 8:
            assert viewing_order[chapter] == [
                "#video-damping-dial", "#video-one-volt-dash", "#video-charged-capacitor",
                "#video-critical-step", "#video-single-crossing", "#video-current-step-stored-energy",
            ]
            assert styles == ["steampunk-airship", "pixel", "retro-vector", "cyberpunk", "anime", "cel"]
    urls = menu.locator(".video-index-item").evaluate_all("els=>els.map(e=>e.href)")
    assert len(set(urls)) == len(CLIPS)
    if shots:
        menu.screenshot(path=shots/f"library-{width}.png")
    for clip in CLIPS:
        if only and clip["id"] not in only:
            continue
        label = "#video-" + clip["id"]
        url, = [u for u in urls if u.endswith(label)]
        # A second fragment in the same chapter would retain the previous lesson's API.
        page.goto("about:blank")
        page.goto(url)
        if clip in stories:
            chapter = int(clip["slug"].split("-")[1][2:])
            assert page.locator(".video-lesson[data-break]").evaluate_all(
                'els=>els.map(e=>"#"+e.id)') == viewing_order[chapter]
        panel = page.locator(label)
        expect(panel).to_be_visible()
        box = panel.locator(".lesson-player")
        cc = panel.locator(".lesson-toggle")
        captions = panel.locator(".lesson-captions")
        video = clip["youtube"]
        assert box.get_attribute("data-youtube") == video
        assert page.locator(".lesson-player iframe, video, a[href*='.mp4']").count() == 0
        assert page.locator("script[src*='youtube.com']").count() == 0
        watch = "https://www.youtube.com/watch?v=" + video
        expect(panel.locator(".lesson-watch")).to_have_attribute("href", watch)
        expect(panel.locator(".lesson-poster")).to_have_attribute("href", watch)
        expect(cc).to_have_attribute("aria-pressed", "false")
        expect(captions).to_be_hidden()
        img = panel.locator("img")
        img.scroll_into_view_if_needed()
        assert img.evaluate("async i=>{await i.decode();return i.naturalWidth===960}")
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
        assert panel.evaluate("e=>e.scrollWidth<=e.clientWidth+1")
        activities = panel.locator(".lesson-try")
        expect(activities).to_have_count(2 if clip["id"]=="frozen-switch" else 1)
        for activity in activities.all():
            expect(activity).to_be_visible()
            assert page.locator(activity.get_attribute("href")).count()==1
        if panel.get_attribute("data-break"):
            assert panel.locator(".lesson-scene").count() >= 3
            expect(panel.locator(".lesson-credit")).to_contain_text("ElevenLabs")
        if shots:
            panel.screenshot(path=shots/f"{clip['id']}-{width}.png")
        for anchor in panel.locator("a[data-time]").all():
            assert anchor.get_attribute("href").startswith(watch)
            params = parse_qs(urlparse(anchor.get_attribute("href")).query)
            assert abs(float(params.get("t", ["0s"])[0][:-1]) - float(anchor.get_attribute("data-time"))) <= 1
        panel.locator(".lesson-actions a[data-time]").first.click()
        page.wait_for_function("!!window.lessonClock")
        frame = box.locator("iframe")
        src = urlparse(frame.get_attribute("src"))
        assert src.netloc == "www.youtube-nocookie.com" and src.path == "/embed/" + video
        # YouTube honors each viewer's CC choice unless the embed forces captions on.
        assert "cc_load_policy" not in parse_qs(src.query)
        assert int(parse_qs(src.query)["start"][0]) == int(clip["replay"])
        assert frame.get_attribute("referrerpolicy") == "strict-origin-when-cross-origin"
        rect = frame.bounding_box()
        assert min(rect["height"], rect["width"]) >= 200
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
        page.evaluate("t => lessonClock.seekTo(t)",clip["pause"]+2.5)
        expect(captions).to_be_hidden()
        cc.click()
        expect(cc).to_have_attribute("aria-pressed", "true")
        expect(captions).to_be_visible()
        expect(captions).to_contain_text("?")
        assert captions.bounding_box()["y"] >= rect["y"] + rect["height"] - 1
        cc.click()
        expect(captions).to_be_hidden()
        expect(cc).to_have_attribute("aria-pressed","false")
        cc.click()
        expect(captions).to_be_visible()
        if clip["id"] == "two-arrows":
            expect(captions).to_contain_text("what should the probe read?")
            exercise = page.locator("#try-two-arrows")
            expect(exercise.locator("output")).to_be_hidden()
            exercise.locator("summary").click()
            meter = exercise.locator(".probe-reading")
            for direction, value in [("up", "−1.5 mA"), ("down", "+1.5 mA"), ("up", "−1.5 mA")]:
                meter.locator(f'input[value="{direction}"]').check()
                expect(meter.locator("output")).to_contain_text(value)
                expect(meter.locator("output")).to_contain_text("from A to ground")
            for dest in ["video-meshes", "video-how-many-node-equations"]:
                expect(exercise.locator(f'a[href="#{dest}"]')).to_have_count(1)
                expect(page.locator("#" + dest)).to_have_count(1)
            assert exercise.evaluate("e=>e.scrollWidth<=e.clientWidth+1")
        if clip["id"] == "slope-current":
            expect(captions).to_contain_text("is the current positive, negative, or zero?")
        if clip["id"] == "coil-returns-energy":
            expect(captions).to_contain_text("Is the coil absorbing energy, or giving it back?")
        check_answer = {
            "slope-current": "gives −2 mA",
            "equate-inputs": "positive rail, +5 V",
            "output-direction": "−1.80 V",
            "radio-message": "220 μC",
            "four-drawings": "3 mW",
            "reading-the-diamond": "current-controlled voltage source (CCVS)",
        }.get(clip["id"])
        if check_answer:
            exercise = page.locator("#try-" + clip["id"])
            expect(exercise.locator("details > p")).to_be_hidden()
            exercise.locator("summary").click()
            expect(exercise.locator("details > p")).to_contain_text(check_answer)
            assert exercise.evaluate("e=>e.scrollWidth<=e.clientWidth+1")
        if "secondPause" in clip:
            replay, question, answer = {
                "switching-snapshots": ("Replay the time constant", "The old one, or the new one?", "60 ms"),
                "two-ways-to-decay": ("Replay the two curves", "Will the two curves still look different?", "2 ms"),
                "coil-voltage": ("Replay the zero crossing", "what will the coil meter read?", "+9.60 V"),
                "charged-capacitor": ("Replay the energy question", "or is some still stored in the circuit?", "0.200 mJ"),
                "critical-step": ("Replay the two factors", "Do they add up to zero, or double?", "2.97 V"),
                "single-crossing": ("Replay the two terms", "Which one lasts longer, the positive or the negative?", "−0.196 V"),
                "current-step-stored-energy": ("Replay the minimum", "or is the coil still carrying current?", "+1 A/s"),
                "coil-returns-energy": ("Replay the energy question", "Does that mean half the energy is left?", "+90 mA"),
                "two-sensors": ("Replay the sensor swap", "Will the output be positive, negative, or zero?", "−0.12 V"),
                "thousand-times": ("Replay the conversion factor", "Which unit goes on the bottom?", "0.0025 A"),
                "twelve-volts": ("Replay the lead drop", "How many volts drop along the lead?", "Kit reads +8.0 V"),
                "choose-the-recorder": ("Replay the battery challenge", "Will our recorder still pass?", "5.71 V"),
                "which-branch": ("Replay prediction at B", "Is that our missing reading?", "0.500 mA"),
                "load-see": ("Replay the simulated short", "How much flows through the wire?", "falls from 5 V to 4 V"),
                "same-load": ("Replay the parallel branches", "leave the sensor free to unplug?", "Kit reads +2 V"),
                "source-between-unknowns": ("Replay the supermesh", "Which mesh current do we subtract?", "I₁ − I₂ = −1 mA"),
                "how-many-node-equations": ("Replay the sign at B", "What sign does it get at B?", "+i₃ − i₄ − i₅ = 0"),
            }[clip["id"]]
            panel.get_by_text(replay, exact=True).click()
            assert abs(page.evaluate("lessonClock.time")-clip["secondReplay"])<.01
            page.evaluate("t=>lessonClock.seekTo(t)",clip["secondPause"]+2.5)
            expect(captions).to_contain_text(question)
            follow_up = page.locator("#try-" + clip["id"])
            expect(follow_up.locator("details")).not_to_have_attribute("open","")
            if clip["id"] == "how-many-node-equations":
                balance = follow_up.locator(".node-balance")
                for value, feedback in [("in","entering"),("none","all three"),("out","Correct")]:
                    balance.locator(f'input[value="{value}"]').check()
                    expect(balance.locator("output")).to_contain_text(feedback)
                expect(follow_up.locator("details")).not_to_have_attribute("open","")
            follow_up.locator("summary").click()
            expect(follow_up.locator("details > p").first).to_contain_text(answer)
            if clip["id"] == "how-many-node-equations":
                expect(follow_up.locator("details")).to_contain_text("24/13 V")
                expect(follow_up.locator("details")).to_contain_text("72/13 V")
                expect(follow_up.locator("a")).to_have_attribute("href", "#video-nodes")
                assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
            if clip["id"] == "load-see":
                expect(follow_up.locator('a[href="#walk-load"]')).to_be_visible()
                expect(follow_up.locator('a[href="#walk-thevenin"]')).to_be_visible()
                expect(follow_up.locator("details")).to_contain_text("+3 − v/2 − v/4 = 0")
                assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
            if clip["id"] == "same-load":
                expect(follow_up.locator('a[href="#walk-transform"]')).to_be_visible()
                expect(follow_up.locator('a[href="#video-circuit-illusion"]')).to_be_visible()
            if clip["id"] == "source-between-unknowns":
                field = follow_up.locator(".source-direction")
                for direction, values in [("up", ("−1 mA","7/3","10/3")), ("down", ("+1 mA","11/3","8/3"))]:
                    field.locator(f'input[value="{direction}"]').check()
                    for term in (*values,"−9 + I₁ + 2I₂ = 0"):
                        expect(field.locator("output")).to_contain_text(term)
                for href in follow_up.locator("a").all():
                    expect(page.locator(href.get_attribute("href"))).to_have_count(1)
                assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
            if clip["id"] == "choose-the-recorder":
                widget = follow_up.locator(".recorder-comparison")
                meter = widget.locator("output")
                expect(meter).to_contain_text("5.714 V · Pass")
                for resistance, limit in [(12,114),(6,57)]:
                    widget.locator(f'input[type="radio"][value="{resistance}"]').check()
                    for ohms in [47, 68, 120]:
                        widget.locator(f'button[data-load="{ohms}"]').click()
                        expect(meter).to_contain_text(f"{6*ohms/(ohms+resistance/2):.3f} V")
                    slider = widget.locator("#recorder-load")
                    slider.fill(str(limit))
                    expect(meter).to_contain_text("5.700 V · Pass")
                    slider.press("ArrowLeft")
                    expect(meter).to_contain_text("Below 5.70 V")
                assert widget.evaluate("e=>e.scrollWidth<=e.clientWidth+1")
                assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
                assert widget.locator("a").get_attribute("href").endswith("#video-sensor-rescue")
        panel.locator("summary").click()
        seek=panel.locator(".lesson-seek").last
        target=float(seek.get_attribute("data-time"))
        seek.click()
        assert panel.locator(".lesson-watch").get_attribute("href") == f"{watch}&t={int(target)}s"
        assert abs(page.evaluate("lessonClock.time") - target) < .01
        for i,activity in enumerate(activities.all()):
            if i:
                panel.get_by_text("Replay the coil",exact=True).click()
                assert abs(page.evaluate("lessonClock.time")-clip["parts"][8]) < .01
            activity.click()
            assert page.evaluate("lessonClock.state") == 2
            assert page.url.endswith(activity.get_attribute("href"))
        page.evaluate('lessonClock.fail()')
        expect(panel.locator(".lesson-status")).to_be_visible()
        expect(panel.locator(".lesson-poster")).to_be_visible()
        expect(panel.locator(".lesson-watch")).to_be_visible()
        print(width,clip['slug'],'poster, YouTube URL, simulated player, CC, replay, transcript, activity and fallback OK',flush=True)
    assert not errors,errors
    page.close()


if __name__ == "__main__":
    args=argparse.ArgumentParser()
    args.add_argument("--base",help="Deployed URL. Defaults to serving docs on loopback.")
    args.add_argument("--shots",type=Path)
    args.add_argument("--widths",nargs="+",type=int,default=[1280,375])
    args.add_argument("--only", nargs="+", choices=[c["id"] for c in CLIPS])
    args.add_argument("--oembed",action="store_true",help="Verify public YouTube metadata.")
    opt=args.parse_args()
    assert not list((ROOT/'docs').rglob('*.mp4'))
    if opt.oembed:
        for clip in CLIPS:
            if not opt.only or clip["id"] in opt.only:
                check_metadata(clip)
        print('Checked public YouTube metadata and owner.',flush=True)
    with serve(opt.base) as base, sync_playwright() as pw:
        br=pw.chromium.launch(channel="chrome",args=["--enable-unsafe-swiftshader"])
        for width in opt.widths:
            run(br,base,width,opt.shots,opt.only)
        br.close()
