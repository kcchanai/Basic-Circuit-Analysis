"""Test the built course figures with Chrome and Playwright, using only local files."""
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

DOCS = Path(__file__).resolve().parents[1] / "docs"
MODEL_LABS = {1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 13, 14, 16}


def verify_models(page, file):
    count = 0
    for panel in page.locator("section.walk").all():
        if file.parent.name == "labs" and int(file.name[:2]) not in MODEL_LABS:
            continue
        panel.scroll_into_view_if_needed()
        button = panel.locator('button[aria-label^="Show 3D view"]')
        if button.get_attribute("aria-pressed") != "true":
            button.click()
        expect(panel.locator(".model-screen canvas")).to_be_visible()
        expect(panel.locator(".model-label:visible").first).to_be_visible()
        assert panel.evaluate("w => w.scrollWidth <= w.clientWidth + 1"), file
        # Verify model reactions to the original walkthroughs, including sign conventions.
        tests = {
            "walk-meshes": [(1, "I₁ − I₂"), (8, "↓ 1.5 mA")],
            "walk-thevenin": [(1, "6 V · open"), (2, "0 V · short"), (2, "↓ 3 mA"),
                              (3, "0 V · wire"), (5, "3 V")],
            "walk-transform": [(1, "↑ 3 mA"), (2, "6 kΩ"), (3, "2 kΩ"), (4, "4 V")],
        }
        for step, text in tests.get(panel.get_attribute("id"), []):
            panel.evaluate("(el,step) => el.showStep(step)", step)
            expect(panel.locator(".model-label:visible").filter(has_text=text).first).to_be_visible()
        if panel.get_attribute("id") == "walk-transform":
            sensor = panel.get_by_role("group", name="Sensor resistance")
            for load, volts, current in [(2, 3, 1.5), (1, 2, 2), (4, 4, 1)]:
                sensor.get_by_role("button", name=f"{load} kΩ", exact=True).click()
                for step in range(6):
                    panel.evaluate("(el,i) => el.showStep(i)", step)
                    expect(panel.locator(".model-label:visible").filter(has_text=f"{volts} V").first).to_be_visible()
                    expect(panel.locator(".walk-stage svg").first).to_contain_text(f"{load} kΩ")
                expect(panel.locator(".walk-answer")).to_contain_text(f"{current} mA at {volts} V")
        count += 1
    return count


def verify_trace(page, bar):
    still = bar.locator("xpath=preceding-sibling::a[1]//img")
    clip = still.get_attribute("data-clip")
    button = bar.locator("button").first
    expect(bar.locator("a[download]")).to_have_attribute("href", clip)
    assert not page.evaluate("(c) => performance.getEntriesByName(new URL(c,location).href).length", clip)
    button.click()
    expect(still).to_have_attribute("src", clip)
    still.evaluate("img => img.decode()")
    button.click()
    expect(still).not_to_have_attribute("src", clip)
    bar.locator("button").last.click()
    modal = page.locator("dialog.figure-viewer[open]")
    expect(modal).to_be_visible()
    modal.locator("img").evaluate("img => img.decode()")
    assert modal.evaluate("d => d.scrollWidth <= d.clientWidth + 1")
    image = modal.locator("img")
    before = image.bounding_box()["width"]
    page.keyboard.press("=")
    assert image.bounding_box()["width"] > before
    page.keyboard.press("0")
    assert image.bounding_box()["width"] == before
    modal.locator(".viewer-animation button").click()
    expect(image).to_have_attribute("src", clip)
    image.evaluate("img => img.decode()")
    page.keyboard.press("Escape")
    expect(modal).to_have_count(0)


def verify(browser, width):
    page = browser.new_page(viewport={"width": width, "height": 840}, reduced_motion="reduce")
    page.set_default_timeout(6000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    images = models = clips = 0
    for file in sorted(DOCS.rglob("*.html")):
        if file.name == "16-rlc-final-review.html":  # redirect to the actual lab
            continue
        page.goto(file.as_uri(), wait_until="load")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), file
        assert "\u2014" not in page.locator("body").inner_text(), file
        figures = page.locator(".figure-open img, .guide-figure img")
        figures.evaluate_all("""imgs => Promise.all(imgs.map(async img => {
            img.loading = "eager";
            await img.decode();
            if (!img.alt || !img.naturalWidth || !img.closest('[aria-haspopup="dialog"]'))
                throw Error("Invalid figure " + img.src);
        }))""")
        images += figures.count()
        models += verify_models(page, file)
        for bar in page.locator(".figure-bar").all():
            verify_trace(page, bar)
            clips += 1
    assert (images, models, clips) == (145, 28, 11), (images, models, clips)
    assert not errors, errors
    print(f"Passed at {width}px with {models} models, {images} images and {clips} GIFs.")
    page.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome", args=["--enable-unsafe-swiftshader"])
        for screen in [1280, 375]:
            verify(browser, screen)
        browser.close()
