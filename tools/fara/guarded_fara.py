"""Run fara-cli with a host allow-list.

Fara can browse anywhere (it has web-search and visit-URL actions). This wrapper
aborts every request to a host that is not listed in FARA_ALLOWED_HOSTS
(comma separated), so a vision agent exploring a test app cannot wander off
or send anything elsewhere. Blocked hosts are printed at the end.

Usage: FARA_ALLOWED_HOSTS=www.example.com python guarded_fara.py <fara-cli arguments>
"""
import os
import sys
from urllib.parse import urlparse

from playwright.async_api import Browser, BrowserType

ALLOWED = {h.strip() for h in os.environ.get("FARA_ALLOWED_HOSTS", "").split(",") if h.strip()}
if not ALLOWED:
    sys.exit("Set FARA_ALLOWED_HOSTS to a comma-separated list of hosts.")
blocked: set[str] = set()


async def _guard(route):
    url = urlparse(route.request.url)
    if url.scheme in ("http", "https") and url.netloc not in ALLOWED:
        blocked.add(url.netloc)
        await route.abort("blockedbyclient")
    else:
        await route.continue_()


def _wrap(cls, name):
    original = getattr(cls, name)

    async def wrapped(self, *args, **kwargs):
        result = await original(self, *args, **kwargs)
        target = result.context if name == "new_page" else result
        await target.route("**/*", _guard)
        return result

    setattr(cls, name, wrapped)


_wrap(Browser, "new_context")
_wrap(Browser, "new_page")
_wrap(BrowserType, "launch_persistent_context")

from fara.run_fara import main  # noqa: E402

try:
    main()
finally:
    print(f"[guard] allowed hosts: {sorted(ALLOWED)}; blocked hosts: {sorted(blocked)}")
