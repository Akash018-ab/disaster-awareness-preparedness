import os
try:
    from dotenv import load_dotenv
    load_dotenv(os.path.join(os.path.abspath(os.path.dirname(__file__)), '.env'))
except ImportError:
    pass

class Config:
    # Flask Security
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'disaster-preparedness-secret-key-2026'

    # Database Configuration (MySQL default with automatic fallback in app.py)
    USE_MYSQL = os.environ.get('USE_MYSQL', 'true').lower() != 'false'
    MYSQL_HOST = os.environ.get('MYSQL_HOST') or 'localhost'
    MYSQL_USER = os.environ.get('MYSQL_USER') or 'root'
    MYSQL_PASSWORD = os.environ.get('MYSQL_PASSWORD') or ''
    MYSQL_DB = os.environ.get('MYSQL_DB') or 'disaster_management_db'
    MYSQL_PORT = int(os.environ.get('MYSQL_PORT') or 3306)

    # SQLite Database Fallback (allows instant running without external MySQL server setup)
    SQLITE_DB_PATH = os.path.join(os.path.abspath(os.path.dirname(__file__)), 'disaster_hub.db')

    # Session settings
    SESSION_COOKIE_HTTPONLY = True
    SESSION_COOKIE_SECURE = False  # Set to True in HTTPS production
    PERMANENT_SESSION_LIFETIME = 86400  # 24 hours
