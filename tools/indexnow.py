"""Notify IndexNow only after GitHub Pages serves this version of each changed page."""
import argparse
import json
import re
import subprocess
import time
from urllib.error import URLError
from urllib.parse import urlsplit
from urllib.request import Request, urlopen

from check_site import ORIGIN, ROOT, paths


def changed_pages(before):
    pages = paths()
    if not before or before == '0' * 40:
        return pages
    if not re.fullmatch('[0-9a-f]{40}', before):
        raise ValueError('Expected a commit SHA')
    names = subprocess.check_output(['git', 'diff', '--name-only', before, 'HEAD'],
                                    cwd=ROOT, text=True).splitlines()
    return {url: page for url, page in pages.items() if str(page.relative_to(ROOT)) in names}


def wait_for_pages(files):
    pending = dict(files)
    for attempt in range(30):
        for url, path in list(pending.items()):
            try:
                with urlopen(f'{url}?deploy={time.time_ns()}', timeout=10) as response:
                    if response.read() == path.read_bytes():
                        pending.pop(url)
            except URLError as error:
                print(f'{url}: {error}')
        if not pending:
            return
        if attempt < 29:
            time.sleep(10)
    raise SystemExit(f'Published files do not match the checkout: {list(pending)}')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--before', help='Previous main commit. Omit for all public pages.')
    parser.add_argument('--submit', action='store_true', help='Wait for publication and send the batch')
    args = parser.parse_args()
    pages = changed_pages(args.before)
    if not pages:
        print('No public HTML changed.')
        return
    keyfile, = [p for p in ROOT.glob('*.txt') if re.fullmatch('[a-f0-9]{32}', p.stem)]
    assert keyfile.read_text().strip() == keyfile.stem
    payload = {'host': urlsplit(ORIGIN).hostname, 'key': keyfile.stem, 'urlList': sorted(pages)}
    print('Pages for IndexNow:', *payload['urlList'], sep='\n')
    if not args.submit:
        return
    wait_for_pages({ORIGIN + keyfile.name: keyfile, **pages})
    request = Request('https://api.indexnow.org/indexnow', data=json.dumps(payload).encode(),
                      headers={'Content-Type': 'application/json; charset=utf-8'})
    with urlopen(request, timeout=30) as result:
        if result.status not in (200, 202):
            raise SystemExit(f'Unexpected IndexNow response: {result.status}')
        print('IndexNow HTTP', result.status, 'submitted' if result.status == 200 else 'key validation pending')


if __name__ == '__main__':
    main()
