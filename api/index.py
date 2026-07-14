import sys
import os

# Put the workspace root and backend folder into python module resolution search paths
sys.path.append(os.path.join(os.path.dirname(__file__), '..'))
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'backend'))

# Vercel Serverless environment is read-only except for /tmp.
# If no database URL environment variable is supplied, write SQLite file to /tmp.
if not os.environ.get("DATABASE_URL"):
    os.environ["DATABASE_URL"] = "sqlite+aiosqlite:////tmp/fifa2026.db"

# Expose the app object
from backend.app.main import app as handler

# Vercel looks for the variable named 'app' by default in index.py
app = handler
