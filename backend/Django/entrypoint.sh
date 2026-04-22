#!/bin/sh

echo "============================================"
echo "  Hospital Backend — Container Starting Up"
echo "============================================"

echo "[1/4] Waiting for MySQL to be ready..."

# Retry loop — wait until MySQL accepts connections
until python -c "
import MySQLdb, os, sys
try:
    MySQLdb.connect(
        host=os.environ.get('DB_HOST', 'db'),
        user=os.environ.get('DB_USER', 'root'),
        passwd=os.environ.get('DB_PASSWORD', ''),
        db=os.environ.get('DB_NAME', 'patient_db'),
        port=int(os.environ.get('DB_PORT', 3306))
    )
    sys.exit(0)
except Exception as e:
    sys.exit(1)
"; do
  echo "  MySQL not ready yet — retrying in 3 seconds..."
  sleep 3
done

echo "  MySQL is ready!"

echo "[2/4] Running database migrations..."
python manage.py migrate --noinput

echo "[3/4] Collecting static files..."
python manage.py collectstatic --noinput

echo "[4/4] Starting Gunicorn server..."
exec gunicorn Django.wsgi:application \
  --bind 0.0.0.0:8000 \
  --workers 3 \
  --timeout 120 \
  --access-logfile - \
  --error-logfile -
