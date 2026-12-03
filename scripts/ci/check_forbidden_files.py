from __future__ import annotations

import shutil
import subprocess
import sys
from pathlib import Path


ENV_EXAMPLE_SUFFIXES = (".example", ".sample", ".template", ".dist")
PRIVATE_KEY_NAMES = {
    "id_dsa",
    "id_ecdsa",
    "id_ed25519",
    "id_rsa",
}
FORBIDDEN_EXACT_NAMES = {
    ".netrc": "netrc credentials file",
    ".pypirc": "python package publishing credentials",
    ".secret": "secret file",
    ".secrets": "secrets file",
    "backup.sql": "database dump",
    "database.sql": "database dump",
    "dump.sql": "database dump",
}
FORBIDDEN_SUFFIXES = {
    ".accdb": "database file",
    ".bak": "backup file",
    ".backup": "backup file",
    ".cer": "certificate file",
    ".crt": "certificate file",
    ".csr": "certificate signing request",
    ".db": "database file",
    ".db3": "database file",
    ".dump": "database dump",
    ".jks": "java keystore",
    ".key": "private key file",
    ".kubeconfig": "kubernetes credentials",
    ".mdb": "database file",
    ".p12": "certificate or private key bundle",
    ".pem": "certificate or private key file",
    ".pfx": "certificate or private key bundle",
    ".sqlite": "sqlite database",
    ".sqlite3": "sqlite database",
}
FORBIDDEN_ARCHIVE_SUFFIXES = {
    ".dump.7z": "compressed database dump",
    ".dump.bz2": "compressed database dump",
    ".dump.gz": "compressed database dump",
    ".dump.xz": "compressed database dump",
    ".dump.zip": "compressed database dump",
    ".sql.7z": "compressed database dump",
    ".sql.bz2": "compressed database dump",
    ".sql.gz": "compressed database dump",
    ".sql.xz": "compressed database dump",
    ".sql.zip": "compressed database dump",
}


def tracked_files() -> list[Path]:
    if shutil.which("git") is None:
        return filesystem_files()

    result = subprocess.run(
        ["git", "ls-files", "-z"],
        check=False,
        stdout=subprocess.PIPE,
        stderr=subprocess.DEVNULL,
    )
    if result.returncode != 0:
        return filesystem_files()

    return [
        Path(filename.decode("utf-8"))
        for filename in result.stdout.split(b"\0")
        if filename
    ]


def filesystem_files() -> list[Path]:
    files: list[Path] = []
    for path in Path(".").rglob("*"):
        if ".git" in path.parts:
            continue
        if path.is_file():
            files.append(path)
    return files


def is_allowed_env_example(name: str) -> bool:
    if name == ".env.example":
        return True
    if not name.startswith(".env."):
        return False
    return name.endswith(ENV_EXAMPLE_SUFFIXES)


def forbidden_reason(path: Path) -> str | None:
    normalized = path.as_posix().lower()
    name = path.name.lower()

    if is_allowed_env_example(name):
        return None

    if name == ".env" or name.startswith(".env."):
        return "environment secrets file"

    if name in PRIVATE_KEY_NAMES:
        return "private key file"

    if name in FORBIDDEN_EXACT_NAMES:
        return FORBIDDEN_EXACT_NAMES[name]

    if name.startswith(".secret.") or name.startswith(".secrets."):
        return "secrets file"

    for suffix, reason in FORBIDDEN_ARCHIVE_SUFFIXES.items():
        if normalized.endswith(suffix):
            return reason

    for suffix, reason in FORBIDDEN_SUFFIXES.items():
        if normalized.endswith(suffix):
            return reason

    return None


def main() -> int:
    violations = [
        (path.as_posix(), reason)
        for path in tracked_files()
        if (reason := forbidden_reason(path)) is not None
    ]

    if not violations:
        print("No forbidden files found.")
        return 0

    print("Forbidden files found. Remove them from the repository:", file=sys.stderr)
    for path, reason in violations:
        print(f"  - {path} ({reason})", file=sys.stderr)

    print(
        "\nUse placeholders such as .env.example for documentation. "
        "If a file is a false positive, document the reason and update "
        "scripts/ci/check_forbidden_files.py deliberately.",
        file=sys.stderr,
    )
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
