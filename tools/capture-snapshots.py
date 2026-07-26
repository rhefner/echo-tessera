#!/usr/bin/env python3
"""Capture four real in-game screenshots from the served Echo Tessera page.

Requires local Playwright venv at /home/hef/.local/browser-libs/venv and the
locally extracted libgbm1 under /home/hef/.local/browser-libs/root.
"""
from __future__ import annotations

import os
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "screenshots"
CHROME = Path.home() / ".cache/ms-playwright/chromium-1228/chrome-linux64/chrome"
LIBS = Path.home() / ".local/browser-libs/root/usr/lib/x86_64-linux-gnu"
DEFAULT_URL = "http://192.168.0.158:8787/"


def main() -> int:
    stamp = time.strftime("%Y%m%d-%H%M%S")
    url = sys.argv[1] if len(sys.argv) > 1 else f"{DEFAULT_URL}?cron_cache_bust={stamp}"
    OUT.mkdir(parents=True, exist_ok=True)
    env = os.environ.copy()
    env["LD_LIBRARY_PATH"] = f"{LIBS}:{env.get('LD_LIBRARY_PATH','')}"
    paths: list[Path] = []
    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path=str(CHROME),
            headless=True,
            env=env,
            args=[
                "--no-sandbox",
                "--disable-dev-shm-usage",
                "--ignore-gpu-blocklist",
                "--enable-webgl",
                "--enable-unsafe-swiftshader",
                "--window-size=1280,720",
            ],
        )
        page = browser.new_page(viewport={"width": 1280, "height": 720}, device_scale_factor=1)
        page.goto(url, wait_until="networkidle", timeout=20_000)
        page.wait_for_timeout(1800)
        page.mouse.click(640, 360)
        sequence = [
            ("spawn-view", []),
            ("move-forward-fire", [lambda: page.keyboard.down("KeyW"), lambda: page.mouse.down(), lambda: page.wait_for_timeout(1600), lambda: page.mouse.up(), lambda: page.keyboard.up("KeyW")]),
            ("look-right", [lambda: page.mouse.move(930, 360), lambda: page.keyboard.down("KeyD"), lambda: page.wait_for_timeout(1200), lambda: page.keyboard.up("KeyD")]),
            ("combat-progress", [lambda: page.keyboard.down("KeyW"), lambda: page.mouse.down(), lambda: page.wait_for_timeout(2200), lambda: page.mouse.up(), lambda: page.keyboard.up("KeyW")]),
        ]
        for idx, (label, actions) in enumerate(sequence, 1):
            for action in actions:
                action()
            page.wait_for_timeout(500)
            path = OUT / f"{stamp}-{idx}-{label}.png"
            page.screenshot(path=str(path), full_page=False)
            paths.append(path)
        browser.close()
    for path in paths:
        print(path)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
