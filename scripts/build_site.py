#!/usr/bin/env python3

import argparse
import json
import shutil
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_SOURCE = ROOT.parent / "ogi-data" / "games"
OUTPUT = ROOT / "website" / "generated"
GAME_OUTPUT = ROOT / "website" / "games"


def load_records(source: Path) -> list[dict]:
    records = []
    seen_ids = set()

    if not source.is_dir():
        raise ValueError(f"data directory does not exist: {source}")

    for path in sorted(source.glob("*.json")):
        with path.open(encoding="utf-8") as handle:
            record = json.load(handle)

        record_id = record.get("id")
        if not isinstance(record_id, str) or not record_id:
            raise ValueError(f"{path}: id must be a non-empty string")
        if record_id != path.stem:
            raise ValueError(f"{path}: id must match the filename")
        if record_id in seen_ids:
            raise ValueError(f"{path}: duplicate id {record_id!r}")

        required = {
            "id",
            "name",
            "identifiers",
            "developers",
            "publishers",
            "releases",
            "platforms",
            "genres",
            "modes",
            "ratings",
            "description",
            "assets",
            "website",
            "gamesSeries",
            "predecessor",
            "successor",
            "remakes",
            "rereleases",
        }
        missing = required.difference(record)
        if missing:
            raise ValueError(f"{path}: missing field(s): {', '.join(sorted(missing))}")
        unsupported = {"tags", "languages"}.intersection(record)
        if unsupported:
            raise ValueError(
                f"{path}: unsupported field(s): {', '.join(sorted(unsupported))}"
            )

        assets = record.get("assets")
        if not isinstance(assets, dict):
            raise ValueError(f"{path}: assets must be an object")
        if not set(assets) <= {"icon", "splash"}:
            raise ValueError(f"{path}: unsupported asset field")
        for asset_name, asset in assets.items():
            if not isinstance(asset, dict):
                raise ValueError(f"{path}: assets.{asset_name} must be an object")
            for field in ("uri", "source"):
                if not isinstance(asset.get(field), str) or not asset[field].strip():
                    raise ValueError(
                        f"{path}: assets.{asset_name}.{field} must be a string"
                    )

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


def build(source: Path) -> None:
    records = load_records(source)
    shutil.rmtree(OUTPUT, ignore_errors=True)
    shutil.rmtree(GAME_OUTPUT, ignore_errors=True)
    OUTPUT.mkdir(parents=True)
    GAME_OUTPUT.mkdir(parents=True)

    manifest = []
    for record in records:
        game_path = source / f"{record['id']}.json"
        shutil.copyfile(game_path, GAME_OUTPUT / game_path.name)
        manifest.append(
            {
                "id": record["id"],
                "name": record["name"],
                "platforms": record.get("platforms", []),
                "genres": record.get("genres", []),
                "identifiers": record.get("identifiers", []),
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
    parser = argparse.ArgumentParser(
        description="Build the OGI website from the canonical data repository."
    )
    parser.add_argument(
        "data_dir",
        nargs="?",
        type=Path,
        default=DEFAULT_SOURCE,
        help="path to the ogi-data games directory",
    )
    args = parser.parse_args()
    build(args.data_dir.resolve())
