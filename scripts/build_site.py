#!/usr/bin/env python3

import json
import shutil
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "website" / "games"
OUTPUT = ROOT / "website" / "generated"


def load_records() -> list[dict]:
    records = []
    seen_ids = set()

    for path in sorted(SOURCE.glob("*.json")):
        with path.open(encoding="utf-8") as handle:
            record = json.load(handle)

        record_id = record.get("id")
        if not isinstance(record_id, str) or not record_id:
            raise ValueError(f"{path}: id must be a non-empty string")
        if record_id != path.stem:
            raise ValueError(f"{path}: id must match the filename")
        if record_id in seen_ids:
            raise ValueError(f"{path}: duplicate id {record_id!r}")

        platforms = set(record.get("platforms", []))
        for collection in ("identifiers", "releases"):
            for item in record.get(collection, []):
                scoped = set(item.get("platforms", []))
                if not scoped <= platforms:
                    raise ValueError(
                        f"{path}: {collection} platforms must be record platforms"
                    )

        seen_ids.add(record_id)
        records.append(record)

    return records


def build() -> None:
    records = load_records()
    shutil.rmtree(OUTPUT, ignore_errors=True)
    OUTPUT.mkdir(parents=True)

    manifest = []
    for record in records:
        manifest.append(
            {
                "id": record["id"],
                "name": record["name"],
                "platforms": record.get("platforms", []),
                "genres": record.get("genres", []),
                "releases": record.get("releases", []),
                "path": f"games/{record['id']}.json",
            }
        )

    (OUTPUT / "games.json").write_text(
        json.dumps(manifest, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )
    print(f"Published {len(records)} game record(s).")


if __name__ == "__main__":
    build()
