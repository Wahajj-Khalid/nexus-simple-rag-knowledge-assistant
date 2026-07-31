import io
import os
import re
from typing import List


ALLOWED_EXTENSIONS = {".pdf", ".txt", ".docx", ".doc", ".md", ".json", ".csv"}


def clean_extracted_text(text: str) -> str:
    text = re.sub(r'\r\n', '\n', text)
    text = re.sub(r' +', ' ', text)
    text = re.sub(r'\n{3,}', '\n\n', text)
    return text.strip()


def parse_pdf(file_bytes: bytes) -> str:
    extracted_text = []

    # Attempt 1: pypdf
    try:
        from pypdf import PdfReader
        reader = PdfReader(io.BytesIO(file_bytes))
        for i, page in enumerate(reader.pages):
            txt = page.extract_text()
            if txt and txt.strip():
                extracted_text.append(f"[Page {i+1}]\n{txt.strip()}")
    except Exception:
        pass

    # Attempt 2: pdfplumber fallback
    if not extracted_text:
        try:
            import pdfplumber
            with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
                for i, page in enumerate(pdf.pages):
                    page_text = page.extract_text()
                    tables = page.extract_tables()

                    table_str = ""
                    if tables:
                        for table in tables:
                            table_str += "\n\n| " + " | ".join([(c or "").replace('\n', ' ') for c in table[0]]) + " |\n"
                            table_str += "| " + " | ".join(["---"] * len(table[0])) + " |\n"
                            for row in table[1:]:
                                table_str += "| " + " | ".join([(c or "").replace('\n', ' ') for c in row]) + " |\n"

                    combined = (page_text or "") + "\n" + table_str
                    if combined.strip():
                        extracted_text.append(f"[Page {i+1}]\n{combined.strip()}")
        except Exception:
            pass

    full_text = clean_extracted_text("\n\n".join(extracted_text))
    if not full_text:
        return "PDF document parsed. Text layer not found or document contains scanned images."
    return full_text


def parse_docx(file_bytes: bytes) -> str:
    try:
        from docx import Document
        doc = Document(io.BytesIO(file_bytes))
        paragraphs = [p.text for p in doc.paragraphs if p.text.strip()]

        table_texts = []
        for table in doc.tables:
            for row in table.rows:
                row_txt = " | ".join([cell.text.strip().replace('\n', ' ') for cell in row.cells])
                if row_txt.strip():
                    table_texts.append(f"| {row_txt} |")

        full_text = "\n\n".join(paragraphs)
        if table_texts:
            full_text += "\n\n" + "\n".join(table_texts)

        return clean_extracted_text(full_text)
    except Exception as e:
        return f"Error parsing DOCX file: {str(e)}"


def parse_document(filename: str, file_bytes: bytes) -> str:
    ext = os.path.splitext(filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise ValueError(f"File extension {ext} is not supported. Allowed formats: PDF, TXT, DOCX, MD, JSON, CSV.")

    if ext == ".pdf":
        return parse_pdf(file_bytes)
    elif ext in [".docx", ".doc"]:
        return parse_docx(file_bytes)
    else:
        return clean_extracted_text(file_bytes.decode('utf-8', errors='ignore'))


def recursive_character_chunker(text: str, chunk_size: int = 600, chunk_overlap: int = 100) -> List[str]:
    if not text or not text.strip():
        return ["Document content empty."]

    text = text.strip()
    chunks = []
    start = 0
    text_len = len(text)

    while start < text_len:
        end = min(start + chunk_size, text_len)

        if end == text_len:
            chunks.append(text[start:end].strip())
            break

        best_break = -1
        separators = ["\n\n", "\n", ". ", "; ", ", ", " "]
        for sep in separators:
            pos = text.rfind(sep, start + chunk_overlap, end)
            if pos != -1:
                best_break = pos + len(sep)
                break

        if best_break == -1 or best_break <= start:
            best_break = end

        chunk_str = text[start:best_break].strip()
        if chunk_str:
            chunks.append(chunk_str)

        next_start = best_break - chunk_overlap
        if next_start <= start:
            next_start = best_break
        start = next_start

    return [c for c in chunks if c]