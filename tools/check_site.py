"""Check the static pages, their search metadata and links without a network connection."""
import json
import re
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = 'https://' + (ROOT / 'CNAME').read_text().strip() + '/'


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.ids = set()
        self.links = []
        self.meta = {}
        self.headings = 0
        self.canonical = []
        self.source = path.read_text()
        self.feed(self.source)
        self.close()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if 'id' in attrs:
            assert attrs['id'] not in self.ids, f"Duplicate id {attrs['id']}"
            self.ids.add(attrs['id'])
        if tag == 'h1':
            self.headings += 1
        if tag == 'meta':
            self.meta[attrs.get('name') or attrs.get('property')] = attrs.get('content')
        if tag == 'link' and attrs.get('rel') == 'canonical':
            self.canonical.append(attrs['href'])
        for key in ('href', 'src', 'poster'):
            if key in attrs:
                self.links.append(attrs[key])

    def check(self, url):
        title, = re.findall(r'<title>(.*?)</title>', self.source)
        assert self.headings == 1 and self.canonical == [url], url
        assert self.meta['og:url'] == url and self.meta['og:title'] == title, url
        assert self.meta['description'] and 'noindex' not in self.meta.get('robots', ''), url
        assert (ROOT / urlsplit(self.meta['og:image']).path.lstrip('/')).is_file(), url
        data, = re.findall(r'<script type="application/ld\+json">(.*?)</script>', self.source, re.S)
        graph = json.loads(data)['@graph']
        types = {node['@type'] for node in graph}
        expected = {'WebSite', 'SoftwareApplication', 'VideoObject'} if url == ORIGIN else {'TechArticle', 'BreadcrumbList'}
        assert expected <= types and any(node.get('url') == url for node in graph), url
        return title


def paths():
    return {urljoin(ORIGIN, str(path.parent.relative_to(ROOT)) + '/'): path
            for path in [ROOT / 'index.html', *ROOT.glob('*/index.html')]
            if path.parent.name not in ('shots', '.taste-skill')}


def check():
    urls = paths()
    locs = [node.text for node in ET.parse(ROOT / 'sitemap.xml').iterfind('{*}url/{*}loc')]
    assert sorted(locs) == sorted(urls), 'Sitemap must list each public page exactly once'
    robots = (ROOT / 'robots.txt').read_text()
    assert 'Sitemap: ' + ORIGIN + 'sitemap.xml' in robots
    docs = (ROOT / 'llms.txt').read_text()
    pages = {url: Page(path) for url, path in urls.items()}
    assert len({page.check(url) for url, page in pages.items()}) == len(pages)
    for url, page in pages.items():
        assert '(' + url + ')' in docs, f'Missing {url} in llms.txt'
        if url != ORIGIN:
            assert urlsplit(url).path in pages[ORIGIN].links, f'No homepage link to {url}'
        for href in page.links:
            dest = urljoin(url, href)
            if not dest.startswith(ORIGIN):
                continue
            path, _, anchor = dest.partition('#')
            if path in pages:
                assert not anchor or anchor in pages[path].ids, f'{url} -> {dest}'
            else:
                assert (ROOT / urlsplit(dest).path.lstrip('/')).is_file(), f'{url} -> {dest}'
    print(f'Checked {len(pages)} pages, metadata, sitemap, llms.txt and internal links')


if __name__ == '__main__':
    check()
