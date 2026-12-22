"""Validate the served capability data against the vendored shared contract 1.0 (contract commit 52ef2d46)
with Python jsonschema, loaded as the contract's own runner (runners/run_jsonschema.py) loads it.

    python3 -I contract/validate.py <capabilities folder>

Checks <folder>/index.json against capability-list and the JWT payload of every <folder>/*.vc.json against
capability. Prints one JSON line per file, {"file", "leaves", "shape", "valid"}, where leaves are the refusals
left once the combining keywords are opened up, so its output can be compared line for line with
contract/validate.mjs (Ajv). Formats are not enforced, by the contract's rule. railId must appear once per
list; JSON Schema cannot say that across entries, so it is checked here as the leaf ["/rails", "uniqueRailId"].
Exits 1 when any file is refused.

The tests import validator() from here, so they validate against the same vendored schemas.
"""

from __future__ import annotations

import base64
import json
import sys
from pathlib import Path

from jsonschema import Draft202012Validator
from referencing import Registry, Resource

HERE = Path(__file__).resolve().parent
SCHEMAS = HERE / "1.0"
BASE = "https://everydayai.link/schema/contract/1.0/"
COMBINING = {"allOf", "anyOf", "oneOf", "if", "then", "else", "$ref", "$dynamicRef"}


def registry() -> Registry:
    reg = Registry()
    for path in sorted(SCHEMAS.glob("*.schema.json")):
        schema = json.loads(path.read_text(encoding="utf-8"))
        reg = reg.with_resource(schema["$id"], Resource.from_contents(schema))
    return reg


def validator(shape: str) -> Draft202012Validator:
    """A validator for one contract shape: "capability", "capability-list" or "rail"."""
    return Draft202012Validator({"$ref": BASE + shape}, registry=registry())


def leaves(errors) -> set:
    found = set()
    for error in errors:
        if error.validator in COMBINING:
            found |= leaves(error.context)
        else:
            found.add(("".join(f"/{part}" for part in error.absolute_path), error.validator))
    return found


def payload(vc_path: Path) -> dict:
    """The JWT payload of an enveloped VC-JOSE credential (decoded, not verified: verify.mjs checks the signature)."""
    envelope = json.loads(vc_path.read_text(encoding="utf-8"))
    jwt = envelope["id"].split("data:application/vc+jwt,", 1)[1]
    segment = jwt.split(".")[1]
    return json.loads(base64.urlsafe_b64decode(segment + "=" * (-len(segment) % 4)))


def check(folder: Path) -> list[dict]:
    validators = {shape: validator(shape) for shape in ("capability-list", "capability")}
    targets = [("index.json", "capability-list", json.loads((folder / "index.json").read_text(encoding="utf-8")))]
    targets += [(p.name, "capability", payload(p)) for p in sorted(folder.glob("*.vc.json"), key=lambda p: p.name)]
    results = []
    for name, shape, instance in targets:
        found = leaves(validators[shape].iter_errors(instance))
        if shape == "capability-list" and isinstance(instance.get("rails"), list):
            ids = [r.get("railId") for r in instance["rails"] if isinstance(r, dict)]
            if len(ids) != len(set(ids)):
                found.add(("/rails", "uniqueRailId"))
        results.append({"file": name, "leaves": sorted([list(x) for x in found]), "shape": shape, "valid": not found})
    return results


def main(argv: list[str]) -> int:
    if len(argv) != 2:
        print("usage: python3 -I contract/validate.py <capabilities folder>", file=sys.stderr)
        return 2
    try:
        results = check(Path(argv[1]))
    except Exception as e:  # a file that cannot be read or decoded is not a refusal: the check did not run
        print(f"validate.py: {type(e).__name__}: {e}", file=sys.stderr)
        return 3
    for result in results:
        print(json.dumps(result, sort_keys=True, separators=(",", ":")))
    return 0 if all(r["valid"] for r in results) else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv))
