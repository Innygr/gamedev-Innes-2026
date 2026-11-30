#!/usr/bin/env python3
"""Validate that assignment pages link to their own GitHub source file."""

from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import quote
import os
import sys


REPOSITORY = os.environ.get("GITHUB_REPOSITORY", "Innygr/gamedev-Innes-2026")
BRANCH = "main"


class SourceLinkParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.source_links = []
        self.in_source_paragraph = False
        self.paragraph_depth = 0

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        classes = attrs.get("class", "").split()

        if tag == "p" and "t2-html-source" in classes:
            self.in_source_paragraph = True
            self.paragraph_depth = 1
        elif self.in_source_paragraph and tag == "p":
            self.paragraph_depth += 1

        if self.in_source_paragraph and tag == "a":
            self.source_links.append(attrs.get("href", ""))

    def handle_endtag(self, tag):
        if self.in_source_paragraph and tag == "p":
            self.paragraph_depth -= 1
            if self.paragraph_depth <= 0:
                self.in_source_paragraph = False


def expected_url(path: Path) -> str:
    encoded_path = quote(path.as_posix(), safe="/")
    return f"https://github.com/{REPOSITORY}/blob/{BRANCH}/{encoded_path}"


pages = sorted(Path(".").glob("t2*.html"))
pages.append(Path("index.html"))
lua_page = Path("Lua/L19-JSON-Innes.html")
if lua_page.exists():
    pages.append(lua_page)

failed = False
for page in pages:
    parser = SourceLinkParser()
    parser.feed(page.read_text(encoding="utf-8"))
    expected = expected_url(page)

    if parser.source_links != [expected]:
        failed = True
        print(f"FAIL {page}: expected exactly one source link to {expected}")
        if parser.source_links:
            for found in parser.source_links:
                print(f"  found: {found}")
        else:
            print("  found: no t2-html-source link")
    else:
        print(f"PASS {page}")

if failed:
    print("\nFix the t2-html-source link so it points to that exact file on GitHub.")
    sys.exit(1)

print(f"\nValidated {len(pages)} source links.")
