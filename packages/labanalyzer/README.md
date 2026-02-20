# Medical Lab Report Analyzer (Backend)

## Setup

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

## Configure Groq

```bash
set GROQ_API_KEY=your_key_here
set GROQ_MODEL=llama-3.3-70b-versatile
```

## Run API

```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

## Endpoints

- `GET /health`
- `POST /analyze` (multipart form-data with file key: `file`)

## Example request (PowerShell)

```powershell
curl.exe -X POST "http://localhost:8000/analyze" -F "file=@C:\path\report.pdf"
```

## Response format

```json
{
  "file_name": "report.pdf",
  "results": [
    {
      "test": "Hemoglobin",
      "value": 11.2,
      "unit": "g/dL",
      "reference_range": "12-16",
      "status": "low"
    }
  ],
  "summary": "..."
}
```
