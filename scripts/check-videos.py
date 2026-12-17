"""Exercise the captioned lessons in the built site with Python Playwright and Chrome."""
import argparse
import json
from pathlib import Path
from urllib.parse import urljoin

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
CLIPS = json.loads((ROOT / 'site/assets/videos/index.json').read_text('utf8'))


def run(browser, base, width, shots, only=None):
    page = browser.new_page(viewport={"width": width, "height": 920}, reduced_motion="reduce")
    page.set_default_timeout(13000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(urljoin(base, "index.html"))
    page.locator('a[href="study-guide.html#videos"]').click()
    menu = page.locator("#videos")
    expect(menu.locator(".video-index-item")).to_have_count(len(CLIPS))
    stories = [c for c in CLIPS if c["id"] not in {"first-reading", "nodes", "meshes", "thevenin", "op-amp", "rc-cursors", "aladdin"}]
    expect(menu.locator(".video-index-item[data-break]")).to_have_count(len(stories))
    # Check the library against the chapter's actual list of published stories.
    for chapter in range(1, 9):
        cards = menu.locator(f'a.video-index-item[data-break][href*="textbook/{chapter:02d}-"]')
        expected = [c for c in stories if f"-ch{chapter:02d}-" in c["slug"]]
        assert len(expected) >= 2
        expect(cards).to_have_count(len(expected))
        assert len(set(cards.evaluate_all("cards=>cards.map(c=>c.dataset.break)"))) == len(expected)
        if chapter == 3:
            ids = cards.evaluate_all("cards=>cards.map(c=>c.hash)")
            assert ids[:4] == ["#video-circuit-disguise", "#video-which-branch", "#video-sensor-mystery", "#video-choose-the-recorder"]
        if chapter == 4:
            ids = cards.evaluate_all("cards=>cards.map(c=>c.hash)")
            assert ids[:3] == ["#video-how-many-node-equations", "#video-moving-ground", "#video-circuit-illusion"]
    urls = menu.locator("a").evaluate_all("els=>els.map(e=>e.href)")
    assert len(set(urls)) == len(CLIPS)
    if shots:
        menu.screenshot(path=shots/f"library-{width}.png")
    for clip in CLIPS:
        if only and clip["id"] not in only:
            continue
        label = "#video-" + clip["id"]
        url, = [u for u in urls if u.endswith(label)]
        page.goto(url)
        panel = page.locator(label)
        expect(panel).to_be_visible()
        v = panel.locator("video")
        cc = panel.locator(".lesson-toggle")
        captions = panel.locator(".lesson-captions")
        expect(cc).to_have_attribute("aria-pressed", "false")
        expect(captions).to_be_hidden()
        assert v.evaluate("v=>!v.querySelector('track').default && v.textTracks[0].mode==='disabled'")
        assert v.get_attribute("preload") == "none"
        assert v.evaluate("v=>v.paused && !v.autoplay && v.controls && v.playsInline")
        assert v.evaluate("async v=>{const i=new Image();i.src=v.poster;await i.decode();return i.naturalWidth===960}")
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
        panel.locator(".lesson-actions a[data-time]").first.click()
        handle=v.element_handle()
        page.wait_for_function("el=>el.readyState>=2 && !el.paused && el.currentTime>0",arg=handle)
        expect(v).to_have_js_property("videoWidth",1920)
        assert abs(v.evaluate("v=>v.duration")-clip["seconds"]) < .16
        assert abs(v.evaluate("v=>v.currentTime") - clip["replay"]) < 2.4
        v.evaluate("(v,t)=>{v.pause();v.currentTime=t+2.5}",clip["pause"])
        page.wait_for_function("v=>!v.seeking && v.readyState>=2",arg=handle)
        expect(cc).to_have_attribute("aria-pressed", "false")
        expect(captions).to_be_hidden()
        assert v.evaluate("v=>v.textTracks[0].mode==='disabled'")
        if clip["id"]=="nodes":
            v.evaluate("v=>v.requestFullscreen()")
            page.wait_for_function("v=>document.fullscreenElement===v",arg=handle)
            assert v.evaluate("v=>v.textTracks[0].mode==='disabled'")
            page.evaluate("document.exitFullscreen()")
            expect(captions).to_be_hidden()
        cc.click()
        expect(cc).to_have_attribute("aria-pressed", "true")
        page.wait_for_function("v=> !v.seeking && v.readyState>=2 && v.textTracks[0]?.activeCues?.length",arg=handle)
        cue=v.evaluate("v=>v.textTracks[0].activeCues[0].text")
        assert "?" in cue, cue
        expect(captions).to_be_visible()
        assert captions.bounding_box()["y"] >= v.bounding_box()["y"] + v.bounding_box()["height"] - 1
        expect(captions).to_contain_text("?")
        if shots and clip["id"]=="nodes":
            panel.screenshot(path=shots/f"paused-{width}.png")
        cc.click()
        expect(captions).to_be_hidden()
        expect(cc).to_have_attribute("aria-pressed", "false")
        assert v.evaluate("v=>v.textTracks[0].mode==='disabled'")
        cc.click()
        expect(captions).to_be_visible()
        if clip["id"]=="nodes":
            v.evaluate("v=>v.requestFullscreen()")
            page.wait_for_function("v=>v.textTracks[0].mode==='showing'",arg=handle)
            page.evaluate("document.exitFullscreen()")
            expect(captions).to_be_visible()
        if "secondPause" in clip:
            replay, question, answer = {
                "choose-the-recorder": ("Replay the battery challenge", "Will our recorder still pass?", "5.71 V"),
                "which-branch": ("Replay prediction at B", "Is that our missing reading?", "0.500 mA"),
                "how-many-node-equations": ("Replay the sign at B", "What sign does it get at B?", "+i₃ − i₄ − i₅ = 0"),
            }[clip["id"]]
            panel.get_by_text(replay, exact=True).click()
            page.wait_for_function("v=>!v.seeking && !v.paused && v.readyState>=2",arg=handle)
            assert abs(v.evaluate("v=>v.currentTime")-clip["secondReplay"])<1.8
            v.evaluate("(v,t)=>{v.pause();v.currentTime=t+2.5}",clip["secondPause"])
            page.wait_for_function("v=>!v.seeking && v.readyState>=2",arg=handle)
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
        page.wait_for_function("v=>!v.seeking && !v.paused && v.readyState>=2",arg=handle)
        assert abs(v.evaluate("v=>v.currentTime")-target)<2.4
        for i,activity in enumerate(activities.all()):
            if i:
                replay=panel.get_by_text("Replay the coil",exact=True)
                replay.click()
                page.wait_for_function("v=>!v.seeking && !v.paused && v.readyState>=2",arg=handle)
                assert abs(v.evaluate("v=>v.currentTime")-clip["parts"][8])<2.4
            activity.click()
            assert v.evaluate("v=>v.paused")
            assert page.url.endswith(activity.get_attribute("href"))
        print(width,clip['slug'],clip['seconds'],'s, playback, captions off by default, CC toggle, replay, transcript, figure OK',flush=True)
    assert not errors,errors
    page.close()


if __name__ == "__main__":
    args=argparse.ArgumentParser()
    args.add_argument("--base",default=(ROOT/'docs').as_uri()+'/')
    args.add_argument("--shots",type=Path)
    args.add_argument("--widths",nargs="+",type=int,default=[1280,375])
    args.add_argument("--only", nargs="+", choices=[c["id"] for c in CLIPS])
    opt=args.parse_args()
    with sync_playwright() as pw:
        br=pw.chromium.launch(channel="chrome",args=["--enable-unsafe-swiftshader"])
        for width in opt.widths:
            run(br,opt.base,width,opt.shots,opt.only)
        br.close()
