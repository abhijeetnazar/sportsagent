FROM python:3.12-slim

WORKDIR /app

RUN pip install --no-cache-dir --upgrade pip==25.3 wheel==0.46.2

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000

CMD ["uvicorn", "agent_new:app", "--host", "0.0.0.0", "--port", "8000"]
