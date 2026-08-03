#!/bin/bash

# Initialize database
echo "Initializing database..."
python app/init_db.py

# Start the server
echo "Starting server..."
uvicorn app.main:app --host 0.0.0.0 --port $PORT
