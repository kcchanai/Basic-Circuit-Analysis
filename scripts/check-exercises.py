"""Optional browser regression checks for the built reader. Run after npm run build.
Requires Python Playwright with Chrome installed. No login or external page is used.
"""
import argparse
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

DOCS = Path(__file__).resolve().parents[1] / "docs"

# Independently calculated readings for the presets in the printed examples.
CHAPTERS = {
    "signs": "−12 mW",
    "loop": "−12 V",
    "divider": "Midpoint 3.00 V",
    "nodes": "Move to B",
    "meshes": "−4(I₁ − I₂)",
    "transform": "3 mA",
    "thevenin": "6 V",
    "load": "1.000 mA",
    "pinout": "Pin 6",
    "rails": "0.440 V",
    "plates": "−1.00 mA",
    "coil": "150.00 mA",
    "settling": "2.117 V",
    "reversal": "12.00 V",
    "energy": "−15.20 mA",
}
LABS = [
    "−5.00 V", "−3.00 mA", "3.60 V", "B is 2.50 V",
    "−9 + I₁ + 2I₂ = 0", "1.500 mA", "2.00 V", "ON +5.00 V",
    "OUT +0.60 V", "1.880 µJ", "−2.000 V", "30.00 ms since the edge",
    "iC 0.00 mA", "−50.48 mA", "80 Ω → 12.895 mA", "More panels",
]
CHECKS = [
    [100, -100, 100, -100],
    [1, 2, 0, -1],
    [3, 4, 4.8, 5.7, 6],
    [1, 0.5, 1.6, 0.8],
    [-5, -2, 5, 3, -5],
    [2, 3, 1, -1],
    [3.16, 1.11, 4.32, 4.75, 4.97],
    ["Underdamped", "Critically damped", "Overdamped", "Overdamped", "Critically damped", "Underdamped"],
]


def exercise(panel, expected):
    choice = panel.locator(".iq-pick").nth(1)
    choice.click()
    expect(panel.locator(".reflection")).to_be_hidden()
    for _ in range(2):  # The second click must replay, even for toggle controls.
        panel.locator(".iq-go").click()
        expect(panel.locator(".walk-answer")).to_contain_text(expected)
    panel.locator(".iq-read a").click()
    panel.locator(".iq-writing").fill("My observation")
    panel.locator(".iq-reason summary").click()
    expect(panel.locator(".iq-reason p")).to_be_visible()
    assert panel.evaluate("p => p.scrollWidth <= p.clientWidth + 1")
    panel.locator(".iq-clear").click()
    expect(panel.locator(".iq-writing")).to_have_value("")
    expect(choice).to_have_attribute("aria-pressed", "false")


def self_check(page, answers):
    check = page.locator(".practice")
    expect(check.locator(".case-picker option")).to_have_count(len(answers))
    for index, answer in enumerate(answers):
        check.locator(".case-picker").select_option(index=index)
        field = check.locator("#prediction")
        if isinstance(answer, str):
            field.select_option(label=answer)
        else:
            field.fill(str(answer).replace("-", "−"))
        check.locator("form button").click()
        expect(check.locator(".feedback")).to_contain_text("Correct.")
        expect(check.locator("details.solution[open]")).to_have_count(1)


def run(fallback):
    errors = []
    seen = set()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome", args=["--disable-webgl"] if fallback else [])
        page = browser.new_page(viewport={"width": 375 if fallback else 1280, "height": 820},
                                reduced_motion="reduce")
        page.on("pageerror", lambda e: errors.append(str(e)))
        for folder, count in [("textbook", 8), ("labs", 16)]:
            for n in range(1, count + 1):
                # Old URLs can be redirects, including the previous Week 16 lab.
                source_dir = "Open Textbook" if folder == "textbook" else "LTspice Lab Guide"
                source, = (DOCS.parent / "content" / source_dir).glob(f"{n:02}-*.md")
                path = DOCS / folder / (source.stem + ".html")
                page.goto(path.as_uri(), wait_until="domcontentloaded")
                if folder == "textbook":
                    for panel in page.locator("section.walk").all():
                        key = panel.get_attribute("id").removeprefix("walk-")
                        assert key not in seen
                        seen.add(key)
                        exercise(panel, CHAPTERS[key])
                        if key == "divider" and not fallback:
                            # The 3D part labels are resistances, not branch currents.
                            probes = panel.locator("button.probe")
                            expect(probes.first).to_have_text("6 kΩ")
                            expect(probes.nth(1)).to_have_text("6 kΩ")
                            probes.first.click()
                            expect(panel.locator(".model-reading")).to_contain_text("1.5 mA")
                    self_check(page, CHECKS[n - 1])
                else:
                    exercise(page.locator("#lab-visual"), LABS[n - 1])
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), path
        browser.close()
    assert seen == CHAPTERS.keys() and not errors, errors
    print(f"Passed {len(seen)} chapter figures, {len(LABS)} labs and {sum(map(len, CHECKS))} self-check cases.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--fallback", action="store_true", help="Use a phone viewport without WebGL.")
    run(parser.parse_args().fallback)
