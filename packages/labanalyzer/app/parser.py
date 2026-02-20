import re
from io import BytesIO
from typing import Any

from pypdf import PdfReader
from pypdf.errors import PdfReadError

try:
    import fitz  # type: ignore
    import pytesseract  # type: ignore
    from PIL import Image  # type: ignore
except ImportError:
    fitz = None
    pytesseract = None
    Image = None

NUMBER_RE = re.compile(r"[-+]?\d[\d,]*(?:\.\d+)?")
RANGE_RE = re.compile(
    r"(?P<low>\d+(?:\.\d+)?)\s*(?:-|to|–|—)\s*(?P<high>\d+(?:\.\d+)?)",
    flags=re.IGNORECASE,
)
LESS_THAN_RE = re.compile(r"<\s*(\d+(?:\.\d+)?)")
GREATER_THAN_RE = re.compile(r">\s*(\d+(?:\.\d+)?)")

SKIP_WORDS = {
    "name",
    "patient",
    "age",
    "gender",
    "date",
    "sample",
    "collected",
    "reported",
    "specimen",
    "doctor",
    "lab",
    "laboratory",
    "reference",
    "method",
    "bill",
    "invoice",
    "registered",
    "collected on",
    "generated on",
    "guideline",
    "kidney disease",
    "male",
    "female",
    "pid",
    "ph",
    "mobile",
}

HARD_SKIP_TERMS = {
    "patient id",
    "pid-",
    "for queries",
    "verified by",
    "report date",
    "sample collected",
    "report status",
    "referred by",
    "date of birth",
    "blood group",
    "pathology",
    "diagnostics",
    "nabl",
    "icmr",
    "www.",
    "http",
}

KNOWN_TESTS = {
    "urea",
    "creatinine",
    "uric acid",
    "calcium",
    "calcium, total",
    "phosphorus",
    "alkaline phosphatase",
    "alkaline phosphatase (alp)",
    "total protein",
    "albumin",
    "sodium",
    "potassium",
    "chloride",
    "hemoglobin",
    "rbc count",
    "wbc count",
    "platelet count",
    "hematocrit",
    "mcv",
    "mch",
    "mchc",
    "neutrophils",
    "lymphocytes",
    "monocytes",
    "eosinophils",
    "basophils",
    "esr",
    "blood glucose",
    "cholesterol",
    "hdl",
    "ldl",
    "triglycerides",
    "tsh",
    "bilirubin",
    "ggtp",
    "alt",
    "ast",
    "a:g ratio",
    "ast:alt ratio",
}

SCALE_BY_TEN_TESTS = {
    "creatinine",
    "uric acid",
    "phosphorus",
    "total protein",
    "potassium",
}

QUALITATIVE_WORDS = {
    "trace",
    "positive",
    "negative",
    "few",
    "occasional",
    "nil",
    "none",
    "seen",
    "turbid",
    "clear",
    "pale",
}


def extract_pdf_text(raw_bytes: bytes) -> str:
    text = _extract_pdf_text_layer(raw_bytes)
    if text.strip():
        return text
    return _extract_pdf_text_ocr(raw_bytes)


def ocr_available() -> bool:
    return bool(fitz and pytesseract and Image)


def _extract_pdf_text_layer(raw_bytes: bytes) -> str:
    try:
        reader = PdfReader(BytesIO(raw_bytes))
    except PdfReadError:
        return ""

    chunks = []
    for page in reader.pages:
        chunks.append(page.extract_text() or "")
    return "\n".join(chunks)


def _extract_pdf_text_ocr(raw_bytes: bytes) -> str:
    if not fitz or not pytesseract or not Image:
        return ""

    try:
        doc = fitz.open(stream=raw_bytes, filetype="pdf")
    except Exception:
        return ""

    chunks: list[str] = []
    for page in doc:
        pix = page.get_pixmap(matrix=fitz.Matrix(2, 2), alpha=False)
        image = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
        chunks.append(pytesseract.image_to_string(image))
    return "\n".join(chunks)


def classify_value(value: float, reference_range: str | None) -> str:
    if not reference_range:
        return "unknown"

    range_text = reference_range.replace(" ", "")

    if "-" in range_text:
        low_text, high_text = range_text.split("-", 1)
        try:
            low = float(low_text)
            high = float(high_text)
        except ValueError:
            return "unknown"

        if value < low:
            return "low"
        if value > high:
            return "high"
        return "normal"

    if range_text.startswith("<"):
        try:
            upper = float(range_text[1:])
        except ValueError:
            return "unknown"
        return "high" if value >= upper else "normal"

    if range_text.startswith(">"):
        try:
            lower = float(range_text[1:])
        except ValueError:
            return "unknown"
        return "low" if value <= lower else "normal"

    return "unknown"


def _parse_range_numbers(reference_range: str | None) -> tuple[float, float] | None:
    if not reference_range:
        return None
    match = RANGE_RE.search(reference_range)
    if not match:
        return None
    return float(match.group("low")), float(match.group("high"))


def _normalize_name(name: str) -> str:
    return " ".join(name.lower().replace(":", " ").split())


def _contains_hard_skip(text: str) -> bool:
    lowered = text.lower()
    return any(term in lowered for term in HARD_SKIP_TERMS)


def _looks_like_known_test(name: str) -> bool:
    normalized = _normalize_name(name)
    for test in KNOWN_TESTS:
        if test in normalized:
            return True
    return False


def _maybe_fix_ocr_decimal(test_name: str, value: float, reference_range: str | None) -> tuple[float, str | None]:
    if not reference_range:
        return value, reference_range
    parsed = _parse_range_numbers(reference_range)
    if not parsed:
        return value, reference_range

    low, high = parsed
    normalized_name = _normalize_name(test_name)
    should_scale = any(test in normalized_name for test in SCALE_BY_TEN_TESTS)
    if not should_scale:
        return value, reference_range

    if low >= 10 and high <= 150:
        fixed_low = low / 10.0
        fixed_high = high / 10.0
        fixed_value = value / 10.0 if value >= 10 else value
        return fixed_value, f"{fixed_low:g}-{fixed_high:g}"

    return value, reference_range


def _clean_text(text: str) -> str:
    return (
        text.replace("\u2013", "-")
        .replace("\u2014", "-")
        .replace("\u00b1", "+/-")
        .replace("\u00a0", " ")
    )


def _is_header_or_noise(line: str) -> bool:
    lowered = line.lower()
    if len(lowered) < 4:
        return True
    if _contains_hard_skip(lowered):
        return True
    return any(word in lowered for word in SKIP_WORDS) and len(NUMBER_RE.findall(lowered)) <= 1


def _extract_reference_range(line: str) -> tuple[str | None, tuple[int, int] | None]:
    match = RANGE_RE.search(line)
    if match:
        low = match.group("low")
        high = match.group("high")
        return f"{low}-{high}", match.span()

    lt = LESS_THAN_RE.search(line)
    if lt:
        return f"<{lt.group(1)}", lt.span()

    gt = GREATER_THAN_RE.search(line)
    if gt:
        return f">{gt.group(1)}", gt.span()

    return None, None


def _extract_numeric_value(text: str) -> float | None:
    match = NUMBER_RE.search(text)
    if not match:
        return None
    raw = match.group().replace(",", "")
    try:
        return float(raw)
    except ValueError:
        return None


def _extract_result_value(text: str) -> tuple[float | None, str | None]:
    stripped = text.strip()
    lowered = stripped.lower()
    has_qualitative_word = any(word in lowered for word in QUALITATIVE_WORDS)
    numeric = _extract_numeric_value(stripped)

    # If result text is qualitative (e.g. "Trace (+1)", "Negative", "Few"),
    # keep it as text and avoid misleading numeric conversion.
    if has_qualitative_word and not re.fullmatch(r"[-+]?\d[\d,]*(?:\.\d+)?", stripped):
        return None, stripped

    return numeric, None


def _range_relation(result_range: str | None, reference_range: str | None) -> str:
    if not result_range or not reference_range:
        return "unknown"

    result_parsed = _parse_range_numbers(result_range)
    ref_parsed = _parse_range_numbers(reference_range)
    if not result_parsed or not ref_parsed:
        return "unknown"

    result_low, result_high = result_parsed
    ref_low, ref_high = ref_parsed

    if result_high > ref_high:
        return "high"
    if result_low < ref_low:
        return "low"
    return "normal"


def _normalize_range_text(text: str) -> str | None:
    cleaned = _clean_text(text).replace(",", "")
    range_match = RANGE_RE.search(cleaned)
    if range_match:
        return f"{range_match.group('low')}-{range_match.group('high')}"
    lt = LESS_THAN_RE.search(cleaned)
    if lt:
        return f"<{lt.group(1)}"
    gt = GREATER_THAN_RE.search(cleaned)
    if gt:
        return f">{gt.group(1)}"
    return None


def _status_from_text(status_text: str) -> str:
    lowered = status_text.lower()
    if "normal" in lowered:
        return "normal"
    if "negative" in lowered or "nil" in lowered or "none" in lowered:
        return "normal"
    if "low" in lowered:
        return "low"
    if "trace" in lowered:
        return "high"
    if "high" in lowered or "abnormal" in lowered or "positive" in lowered:
        return "high"
    if "turbid" in lowered or "trace" in lowered:
        return "high"
    return "unknown"


def _parse_table_entries(cleaned_text: str) -> list[dict[str, Any]]:
    lines = [" ".join(line.split()) for line in cleaned_text.splitlines() if line.strip()]
    entries: list[dict[str, Any]] = []
    seen: set[tuple[str, float | None, str | None]] = set()
    i = 0
    in_table = False
    has_unit_column = True

    while i < len(lines):
        line = lines[i]
        lowered = line.lower()

        if "test name" in lowered and "reference range" in " ".join(l.lower() for l in lines[i : i + 6]):
            header_window = " ".join(l.lower() for l in lines[i : i + 6])
            has_unit_column = "unit" in header_window
            in_table = True
            i += 1
            continue

        if not in_table:
            i += 1
            continue

        if any(token in lowered for token in {"section ", "remarks", "verified by", "for queries"}):
            in_table = False
            i += 1
            continue

        if "test name" in lowered:
            i += 1
            continue

        step = 5 if has_unit_column else 4
        if i + step - 1 >= len(lines):
            break

        test_name = lines[i]
        if _contains_hard_skip(test_name):
            i += 1
            continue

        result_line = lines[i + 1]
        range_line = lines[i + 2]
        unit_line = lines[i + 3] if has_unit_column else ""
        status_line = lines[i + 4] if has_unit_column else lines[i + 3]

        value, result_text = _extract_result_value(result_line)
        reference_range = _normalize_range_text(range_line)
        result_range = _normalize_range_text(result_line)

        if value is None and not result_text:
            i += 1
            continue

        if value is not None:
            value, reference_range = _maybe_fix_ocr_decimal(test_name, value, reference_range)
            status = classify_value(value, reference_range)
        else:
            status = "unknown"

        if status == "unknown":
            status = _range_relation(result_range, reference_range)

        if status == "unknown":
            status = _status_from_text(status_line) if status_line else _status_from_text(result_line)

        if status == "unknown":
            status = _status_from_text(result_line)

        item = {
            "test": test_name,
            "value": value,
            "unit": unit_line if unit_line.lower() not in {"high", "low", "normal"} else "",
            "reference_range": reference_range,
            "status": status,
        }
        if result_text:
            item["result_text"] = result_text
        elif result_range and result_range != reference_range:
            item["result_text"] = result_line.strip()

        key = (item["test"].lower(), item["value"], item["reference_range"])
        if key not in seen:
            seen.add(key)
            entries.append(item)

        i += step

    return entries


def _parse_line(line: str) -> dict[str, Any] | None:
    if _is_header_or_noise(line):
        return None

    reference_range, range_span = _extract_reference_range(line)
    numbers = list(NUMBER_RE.finditer(line))
    if not numbers:
        return None

    value_match = None
    for num in numbers:
        if range_span and range_span[0] <= num.start() and num.end() <= range_span[1]:
            continue
        value_match = num
        break

    if value_match is None:
        return None

    value_text = value_match.group().replace(",", "")
    try:
        value = float(value_text)
    except ValueError:
        return None

    test_name = line[: value_match.start()].strip(" -:\t")
    if not test_name or len(test_name) < 2:
        return None
    if any(ch.isdigit() for ch in test_name):
        return None
    if _contains_hard_skip(test_name):
        return None
    if len(test_name) > 45 and not _looks_like_known_test(test_name):
        return None

    right_bound = range_span[0] if range_span else len(line)
    unit_text = line[value_match.end() : right_bound].strip(" -:\t")
    unit_match = re.search(r"[A-Za-z/%^0-9]+(?:\s*[A-Za-z/%^0-9]+)*", unit_text)
    unit = unit_match.group(0) if unit_match else ""
    if unit.lower() in {"high", "low", "normal"}:
        unit = ""

    value, reference_range = _maybe_fix_ocr_decimal(test_name, value, reference_range)
    status = classify_value(value, reference_range)

    return {
        "test": " ".join(test_name.split()),
        "value": value,
        "unit": unit,
        "reference_range": reference_range,
        "status": status,
    }


def parse_lab_entries(text: str) -> list[dict[str, Any]]:
    cleaned = _clean_text(text)
    entries: list[dict[str, Any]] = _parse_table_entries(cleaned)
    seen: set[tuple[str, float | None, str | None]] = set()

    for e in entries:
        seen.add((e["test"].lower(), e["value"], e["reference_range"]))

    for raw_line in cleaned.splitlines():
        line = " ".join(raw_line.split())
        parsed = _parse_line(line)
        if not parsed:
            continue
        if parsed["reference_range"] is None and not _looks_like_known_test(parsed["test"]):
            continue

        key = (parsed["test"].lower(), parsed["value"], parsed["reference_range"])
        if key in seen:
            continue
        seen.add(key)
        entries.append(parsed)

    return entries
