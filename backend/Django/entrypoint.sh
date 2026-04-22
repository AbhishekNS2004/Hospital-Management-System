#!/bin/sh

echo "Waiting for MySQL to be ready..."

# Wait until MySQL is accepting connections
while ! python -c "
import MySQLdb
import os
try:
    MySQLdb.connect(
        host=os.environ.get('DB_HOST', 'db'),
        user=os.environ.get('DB_USER', 'root'),
        passwd=os.environ.get('DB_PASSWORD', ''),
        db=os.environ.get('DB_NAME', 'patient_db'),
        port=int(os.environ.get('DB_PORT', 3306))
    )
    print('MySQL ready!')
except Exception as e:
    print(f'MySQL not ready: {e}')
    exit(1)
" 2>/dev/null; do
  echo "MySQL not ready yet — retrying in 3 seconds..."
  sleep 3
done

echo "Running migrations..."
python manage.py migrate --noinput

echo "Starting Gunicorn server..."
exec gunicorn Django.wsgi:application --bind 0.0.0.0:8000 --workers 3 --timeout 120
