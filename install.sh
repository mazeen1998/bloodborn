#!/bin/sh
# Puts the newest release of Bloodborn into ~/.local, or wherever PREFIX says. The same line again updates it.
#
#     curl -fsSL https://raw.githubusercontent.com/mazeen1998/bloodborn/main/install.sh | sh
set -eu

stop() {
    echo "Bloodborn: $1" >&2
    exit 1
}

# In a function, so that nothing runs of a script that arrived in part.
main() {
    to=${PREFIX:-$HOME/.local}
    from=https://github.com/mazeen1998/bloodborn/releases/latest/download
    file=bloodborn-linux-x86_64.tar.gz
    [ "$(uname -sm)" = 'Linux x86_64' ] || stop 'So far there are only builds for Linux on x86-64.'
    grep -qw avx2 /proc/cpuinfo || stop 'It needs a processor with AVX2, as those since 2015 have it.'
    [ -x /lib64/ld-linux-x86-64.so.2 ] || stop 'It needs glibc 2.34 or later. The loader /lib64/ld-linux-x86-64.so.2 is missing.'
    new=$(mktemp -d)
    trap 'rm -rf "$new"' EXIT
    curl -fL --progress-bar -o "$new/file" "$from/$file" || stop 'The download failed.'
    curl -fsSL -o "$new/SHA256SUMS" "$from/SHA256SUMS" || stop 'The list of sums failed.'
    want=$(awk -v f="$file" '$2 == f { print $1 }' "$new/SHA256SUMS")
    [ ${#want} -eq 64 ] || stop 'The list of sums has no sum for this file.'
    [ "$(sha256sum "$new/file" | awk '{ print $1 }')" = "$want" ] || stop 'The file is not the one that its sum says.'
    tar -xf "$new/file" -C "$new"
    version=$("$new/bin/bloodborn" --version) || stop 'It does not run here. It needs glibc 2.34 or later.'
    mkdir -p "$to/bin"
    # A browser that is running keeps the file that it was started from.
    mv -f "$new/bin/bloodborn" "$to/bin/"
    cp -R "$new/share" "$to/"
    # GNOME looks for new icons only once the date of this folder is another.
    touch "$to/share/icons/hicolor" "$to/share/icons"
    # Desktops don't show a program that they can't find, and few have this folder in the PATH that they were started with.
    # Quotes only where it has to have them: xdg-settings doesn't find a program in quotes, so it could never open links.
    case $to in *[!A-Za-z0-9/._-]*) q='"' ;; *) q= ;; esac
    sed "s|^Exec=bloodborn|Exec=$q$to/bin/bloodborn$q|" "$new/share/applications/bloodborn.desktop" > "$to/share/applications/bloodborn.desktop"
    ! command -v update-desktop-database > /dev/null || update-desktop-database -q "$to/share/applications" || true
    echo "$version is in $to/bin."
    case ":$PATH:" in
        *":$to/bin:"*) run=bloodborn ;;
        *) run=$to/bin/bloodborn; echo "That folder isn't in your PATH yet: export PATH=\"$to/bin:\$PATH\"" ;;
    esac
    echo "Run \"$run\" for the window, or \"$run help\" for what agents and scripts can do."
}

main
