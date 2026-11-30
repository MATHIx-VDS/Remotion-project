# Image légère Python 3.11
FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    DOSSIER_DATA=/data

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app ./app
COPY static ./static

# Les bases SQLite vivent dans /data : montez-y un volume pour ne pas tout
# perdre à chaque redéploiement.
RUN mkdir -p /data
EXPOSE 8000

# UN SEUL worker : le bot (planificateur) tourne dans le processus du serveur.
CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000} --workers 1"]
