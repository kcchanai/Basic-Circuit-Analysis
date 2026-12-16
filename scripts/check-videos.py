"""Exercise the captioned lessons in the built site with Python Playwright and Chrome."""
import argparse
import json
from pathlib import Path
from urllib.parse import urljoin

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
CLIPS = json.loads((ROOT / 'site/assets/videos/index.json').read_text('utf8'))


def run(browser, base, width, shots):
    page = browser.new_page(viewport={"width": width, "height": 920}, reduced_motion="reduce")
    page.set_default_timeout(13000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(urljoin(base, "index.html"))
    page.locator('a[href="study-guide.html#videos"]').click()
    menu = page.locator("#videos")
    expect(menu.locator(".video-index-item")).to_have_count(len(CLIPS))
    urls = menu.locator("a").evaluate_all("els=>els.map(e=>e.href)")
    assert len(set(urls)) == len(CLIPS)
    if shots:
        menu.screenshot(path=shots/f"library-{width}.png")
    for clip in CLIPS:
        label = "#video-" + clip["id"]
        url, = [u for u in urls if u.endswith(label)]
        page.goto(url)
        panel = page.locator(label)
        expect(panel).to_be_visible()
        v = panel.locator("video")
        assert v.get_attribute("preload") == "none"
        assert v.evaluate("v=>v.paused && !v.autoplay && v.controls && v.playsInline")
        assert v.evaluate("async v=>{const i=new Image();i.src=v.poster;await i.decode();return i.naturalWidth===960}")
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
        assert panel.evaluate("e=>e.scrollWidth<=e.clientWidth+1")
        assert page.locator(panel.locator(".lesson-try").get_attribute("href")).count()==1
        if shots and clip["id"] in ("meshes","op-amp","sensor-mystery","one-volt-dash"):
            panel.screenshot(path=shots/f"{clip['id']}-{width}.png")
        panel.locator(".lesson-actions a[data-time]").click()
        handle=v.element_handle()
        page.wait_for_function("el=>el.readyState>=2 && !el.paused && el.currentTime>0",arg=handle)
        expect(v).to_have_js_property("videoWidth",1920)
        assert abs(v.evaluate("v=>v.duration")-clip["seconds"]) < .16
        assert abs(v.evaluate("v=>v.currentTime") - clip["replay"]) < 2.4
        v.evaluate("(v,t)=>{v.pause();v.currentTime=t+2.5}",clip["pause"])
        page.wait_for_function("v=> !v.seeking && v.readyState>=2 && v.textTracks[0]?.activeCues?.length",arg=handle)
        cue=v.evaluate("v=>v.textTracks[0].activeCues[0].text")
        assert "?" in cue, cue
        cc = panel.locator(".lesson-toggle")
        captions = panel.locator(".lesson-captions")
        expect(captions).to_be_visible()
        assert captions.bounding_box()["y"] >= v.bounding_box()["y"] + v.bounding_box()["height"] - 1
        expect(captions).to_contain_text("?")
        if shots and clip["id"]=="nodes":
            panel.screenshot(path=shots/f"paused-{width}.png")
        cc.click()
        expect(captions).to_be_hidden()
        cc.click()
        expect(captions).to_be_visible()
        if clip["id"]=="nodes":
            v.evaluate("v=>v.requestFullscreen()")
            page.wait_for_function("v=>v.textTracks[0].mode==='showing'",arg=handle)
            page.evaluate("document.exitFullscreen()")
            expect(captions).to_be_visible()
        panel.locator("summary").click()
        seek=panel.locator(".lesson-seek").last
        target=float(seek.get_attribute("data-time"))
        seek.click()
        page.wait_for_function("v=>!v.seeking && !v.paused && v.readyState>=2",arg=handle)
        assert abs(v.evaluate("v=>v.currentTime")-target)<2.4
        panel.locator(".lesson-try").click()
        assert v.evaluate("v=>v.paused")
        assert page.url.endswith(panel.locator(".lesson-try").get_attribute("href"))
        print(width,clip['slug'],clip['seconds'],'s, playback, captions, replay, transcript, figure OK',flush=True)
    assert not errors,errors
    page.close()


if __name__ == "__main__":
    args=argparse.ArgumentParser()
    args.add_argument("--base",default=(ROOT/'docs').as_uri()+'/')
    args.add_argument("--shots",type=Path)
    args.add_argument("--widths",nargs="+",type=int,default=[1280,375])
    opt=args.parse_args()
    with sync_playwright() as pw:
        br=pw.chromium.launch(channel="chrome",args=["--enable-unsafe-swiftshader"])
        for width in opt.widths:
            run(br,opt.base,width,opt.shots)
        br.close()
