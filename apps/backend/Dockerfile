# -------- Base Image --------
FROM python:3.11-slim

# -------- Environment --------
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# -------- System deps (minimal) --------
RUN apt-get update && apt-get install -y \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# -------- Create non-root user --------
RUN useradd -m appuser

# -------- Set workdir --------
WORKDIR /app

# -------- Install dependencies first (cache layer) --------
COPY requirements.txt .

RUN pip install --no-cache-dir --upgrade pip \
    && pip install --no-cache-dir -r requirements.txt

# -------- Copy application code --------
COPY app/ ./app/

# -------- Change ownership --------
RUN chown -R appuser:appuser /app

USER appuser

# -------- Expose port --------
EXPOSE 8000

# -------- Start FastAPI --------
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]