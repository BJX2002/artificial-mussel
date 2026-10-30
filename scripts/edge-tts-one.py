import asyncio
import json
import sys

import edge_tts


async def main():
    payload = json.loads(sys.stdin.buffer.read().decode("utf-8"))
    communicator = edge_tts.Communicate(
        text=payload["text"],
        voice=payload["voice"],
        rate=payload.get("rate", "+0%"),
    )
    await communicator.save(payload["target"])


asyncio.run(main())
