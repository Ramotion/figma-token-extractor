from __future__ import annotations

import shutil
import sys
import textwrap


REQUIRED_TOOLS = ("gitleaks",)


def main() -> int:
    missing_tools = [tool for tool in REQUIRED_TOOLS if shutil.which(tool) is None]
    if not missing_tools:
        return 0

    tools = ", ".join(missing_tools)
    message = f"""
    Missing required pre-commit tool(s): {tools}

    Install the missing native CLI for your OS and make sure it is available in PATH.
    For Gitleaks, use the official release binary or your OS package manager:
      https://github.com/gitleaks/gitleaks/releases

    Then rerun:
      pre-commit run

    See docs/security-checks.md for cross-platform setup notes.
    """
    print(textwrap.dedent(message).strip(), file=sys.stderr)
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
