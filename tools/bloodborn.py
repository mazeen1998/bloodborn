#!/usr/bin/env python3
"""Turns the source of Hemoglobin into that of Bloodborn: the names, the folders, the addresses, the logo and the plugin that is built in.

    tools/bloodborn.py                  renames whatever still has the old names, and can run as often as you like
    tools/bloodborn.py --merge TAG      first merges that release of upstream, and keeps the files that are ours

What keeps the old name does so on purpose: the namespace `hemo` (the profile of tools/pack.py goes by it), what plugins call (`hemo.on`), what test suites
ask for (`hemo:options`), the mark at the start of a file in net/boxes.blood, and everything that says where this browser comes from.
"""
import pathlib
import re
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent.parent
OURS = 'https://github.com/mazeen1998/bloodborn'
VERSION = '0.1.3'
RELEASE_KEYS = ('56ea22283a31ece6b75e7e84d865870ba03601a0a67116cfa97c91fb3debab7b', 'f2f1c9078fb6748903569399a04e67ceacf2743d75ea0bc8d8fb9bc2c7b2d30a')

# Written for Bloodborn: a merge leaves them alone.
KEPT = ['README.md', 'brand', 'install.sh', 'tools/sign.py', 'tools/bloodborn.py', '.github/workflows/release.yml', '.github/workflows/ci.yml', '.github/SECURITY.md', '.github/CONTRIBUTING.md', '.github/ISSUE_TEMPLATE', '.github/workflows/upstream.yml']
# For systems that Bloodborn has no builds for yet, or pictures of Hemoglobin.
GONE = ['install.ps1', '.github/workflows/mac.yml', '.github/workflows/win.yml', '.github/CODEOWNERS', '.github/notarize.sh', '.github/mac-*', '.github/win-*', 'docs/assets/*']
# Numbers and texts about Hemoglobin itself, and licences.
AS_IT_IS = ('bench/', 'brand/', 'LICENSE', 'HYPHENS-LICENSE.txt', 'UNICODE-LICENSE.txt', 'README.md', '.github/SECURITY.md', '.github/CONTRIBUTING.md', '.github/workflows/upstream.yml', 'tools/bloodborn.py', 'tools/train.py')

NAMES = [
    ('https://github.com/G-man3207/Hemoglobin/releases/download/profile-', '\0profile'),
    ('"What Hemoglobin keeps', '\0keeps'), ('lines.push_str("What Hemoglobin keeps', '\0lines'),
    ('hemoglobin-plugin', '\0topic'), ('wiki/Hemoglobin', '\0wiki'),
    ('io.hemoglobin.hemo', 'io.github.mazeen1998.bloodborn'), ('io.hemoglobin.tab', 'io.github.mazeen1998.bloodborn.tab'), ('"io.hemoglobin"', '"io.github.mazeen1998"'),
    ('G-man3207/Hemoglobin', 'mazeen1998/bloodborn'), ('"/Hemoglobin/HEAD/', '"/bloodborn/HEAD/'),
    ('https://hemoglobin.io/', OURS), ('https://hemoglobin.io', OURS),
    ('Hemoglobin', 'Bloodborn'), ('hemoglobin', 'bloodborn'),
]
BACK = {new: old for old, new in NAMES if new.startswith('\0')}

# Where `hemo` is the command, its folder or its argv, and not the namespace.
COMMAND = re.compile(r'(?<![\w.$-])(?<!namespace )(?<!use )(?<!MacOS/)hemo(?=[^\w:.-]|[.:](?:["\s]|$)|$)', re.M)
COMMANDS = {
    'agent/cli.blood', 'agent/mcp.blood', 'agent/session.blood', 'agent/commands.blood', 'browser/newer.blood', 'browser/newer_tests.blood', 'driver/front.blood', 'driver/session.blood', 'main.blood',
    'plugin/plugins.blood', 'plugin/sources.blood', 'profile/profile.blood', 'system/usual.blood', 'system/usual_tests.blood', 'window/display.blood', 'window/wayland.blood', 'window/window.blood',
    'packaging/hemoglobin.desktop', 'packaging/bloodborn.desktop', 'packaging/io.hemoglobin.hemo.metainfo.xml', 'packaging/io.github.mazeen1998.bloodborn.metainfo.xml',
    'AGENTS.md', 'docs/agents.md', 'docs/plugins.md', 'plugin/examples/README.md', '.gitignore',
}


def git(*argv):
    return subprocess.run(['git', *argv], cwd=HERE, check=True, capture_output=True, text=True).stdout


def once(text, old, new, where):
    """Puts something in its place, and says so if upstream has moved that."""
    if new in text:
        return text
    if text.count(old) != 1:
        sys.exit(f'{where}: this isn\'t there once any more: {old[:80]}')
    return text.replace(old, new)


def merge(tag):
    before = git('rev-parse', 'HEAD').strip()
    subprocess.run(['git', 'merge', '--no-commit', '--no-ff', '-X', 'theirs', tag], cwd=HERE)
    for path in KEPT:
        git('checkout', before, '--', path)
    (HERE / 'tools/upstream.txt').write_text(tag + '\n')


def rename():
    for pattern in GONE:
        for path in HERE.glob(pattern):
            path.unlink()
    for name in git('ls-files', '-c', '-o', '--exclude-standard').splitlines():
        path = HERE / name
        if name.startswith(AS_IT_IS) or not path.is_file():
            continue
        try:
            was = path.read_bytes().decode()
        except UnicodeDecodeError:
            continue
        text = was
        for old, new in NAMES:
            text = text.replace(old, new)
        for new, old in BACK.items():
            text = text.replace(new, old)
        if name in COMMANDS:
            # There that word alone is what scripts of a plugin call.
            theirs = name in ('docs/plugins.md', 'plugin/plugins.blood')
            text = COMMAND.sub(lambda m: 'hemo' if theirs and text[m.start() - 1:m.end() + 1] == '`hemo`' else 'bloodborn', text)
        text = text.replace('["hemo", ', '["bloodborn", ')
        if text != was:
            path.write_bytes(text.encode())
        renamed = name.replace('io.hemoglobin.hemo', 'io.github.mazeen1998.bloodborn').replace('Hemoglobin', 'Bloodborn').replace('hemoglobin', 'bloodborn')
        if renamed != name:
            path.rename(HERE / renamed)


def edit(name, change):
    path = HERE / name
    was = path.read_text(encoding='utf-8')
    text = change(was)
    if text != was:
        path.write_text(text, encoding='utf-8')


def ours():
    def browser(t):
        t = re.sub(r'(?m)^pub const VERSION: str = ".*"$', f'pub const VERSION: str = "{VERSION}"', t)
        mark = re.search(r' d="([^"]+)"', (HERE / 'brand/mark.svg').read_text())[1]
        t = re.sub(r'(?m)^/// The (?:four drops|two cells) of `brand/mark.svg`', '/// The B of `brand/mark.svg`', t)
        return re.sub(r'(?m)^const MARK: str = ".*"$', lambda _: f'const MARK: str = "{mark}"', t)
    edit('browser/browser.blood', browser)
    # An older version, and ours counts from there.
    edit('system/system_fonts_tests.blood', lambda t: t.replace('0.1.0', '0.0.1'))
    # The name of its folder is five letters longer.
    edit('agent/session.blood', lambda t: t.replace('safe.len() - 41)', 'safe.len() - 46)'))
    edit('package.blood', lambda t: re.sub(r'(?m)^(    version: )".*"', rf'\1"{VERSION}"', t))

    def newer(t):
        keys = ''.join(f'    "{key}",\n' for key in RELEASE_KEYS)
        return re.sub(r'(const RELEASE_KEYS: \[str; 2\] = \[\n)(?:    "[0-9a-f]{64}",\n){2}', lambda m: m[1] + keys, t)
    edit('browser/newer.blood', newer)

    logo = (HERE / 'brand/logo.svg').read_text().replace(' fill="#dc1f3a"', '')
    box, paths = re.search(r'viewBox="([^"]+)"', logo)[1], logo[logo.index('<path'):logo.index('</svg>')]
    edit('ui/interface.blood', lambda t: re.sub(r'<symbol id="logo" viewBox="[^"]+">.*?</symbol>', lambda _: f'<symbol id="logo" viewBox="{box}">{paths}</symbol>', t, count=1, flags=re.S))
    facets = re.findall(r'<path fill="#([0-9a-f]{6})" d="([^"]+)"/>', (HERE / 'brand/icon.svg').read_text())

    def icon(t):
        t = re.sub(r'(?ms)^/// The (?:sides of the B in|mark of).*?^priv const FACETS: .*?^\]\n\n', '', t)
        rows = ''.join(f'    (0x{c[:4].upper()}_{c[4:].upper()}FF, "{d}"),\n' for c, d in facets)
        new = f'/// The sides of the B in `brand/icon.svg`, 512 wide and high, each with its colour.\npriv const FACETS: [(u32, str); {len(facets)}] = [\n{rows}]\n\n'
        at = t.index('/// `brand/icon.svg` in the sizes that task bars')
        t = t[:at] + new + t[at:]
        # Hemoglobin has one mark of one colour there.
        return re.sub(r"        // The mark with some room around it\.\n.*?\n.*?\n", '        for (color, path) in FACETS { c.fill_path(paint.path_data(path), .NonZero, .Color(css.Color { rgba: color })) }\n', t)
    edit('ui/shell.blood', icon)
    edit('ui/shell.blood', lambda t: once(t, "        b.look_for_newer()\n        read(", "        b.add_own_plugins()\n        b.look_for_newer()\n        read(", 'ui/shell.blood'))

    def pack(t):
        for old in ("put('usr/bin/hemo',", "(app / 'usr/bin/hemo')", "symlink_to('usr/bin/hemo')"):
            t = once(t, old, old.replace('bin/hemo', 'bin/bloodborn'), 'tools/pack.py')
        return t
    edit('tools/pack.py', pack)
    edit('packaging/io.github.mazeen1998.bloodborn.metainfo.xml', lambda t: re.sub(r'  <releases>.*?</releases>', f'  <releases>\n    <release version="{VERSION}" date="2027-01-01"/>\n  </releases>', t, flags=re.S))
    # Its pictures show Hemoglobin.
    edit('docs/plugins.md', lambda t: re.sub(r'<picture>.*?</picture>\n\n?', '', t, flags=re.S))

    manifest, main = ((HERE / 'plugin/cookie-closer' / name).read_text(encoding='utf-8') for name in ('plugin.json', 'main.js'))
    assert '"##' not in manifest + main
    (HERE / 'plugin/cookie_closer.blood').write_text(
        '/// The files of plugin/cookie-closer, which a new profile gets. Made by tools/bloodborn.py: change those, and run it again.\nnamespace hemo\n\n'
        f'const COOKIE_CLOSER: (str, str) = (r##"{manifest}"##, r##"{main}"##)\n', encoding='utf-8')


if __name__ == '__main__':
    if sys.argv[1:2] == ['--merge'] and len(sys.argv) == 3:
        merge(sys.argv[2])
    elif len(sys.argv) > 1:
        sys.exit(__doc__)
    rename()
    ours()
