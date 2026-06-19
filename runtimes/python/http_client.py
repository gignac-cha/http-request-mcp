import json
import sys

import requests


def main():
    raw = sys.stdin.read()
    payload = json.loads(raw)

    method = payload["method"].upper()
    url = payload["url"]
    headers = payload.get("headers")
    body = payload.get("body")

    if method in ("GET", "HEAD"):
        body = None

    response = requests.request(
        method=method,
        url=url,
        headers=headers,
        data=body,
        timeout=30,
    )

    result = {
        "status": response.status_code,
        "headers": dict(response.headers),
        "body": response.text,
    }

    sys.stdout.write(json.dumps(result))


if __name__ == "__main__":
    main()
