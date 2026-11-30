import mysql.connector
from backend.config import DB_CONFIG

def get_connection():
    return mysql.connector.connect(
        host=DB_CONFIG["host"],
        user=DB_CONFIG["user"],
        password=DB_CONFIG["password"],
        database=DB_CONFIG["database"],
    )

def execute_query(query, params=None, fetch=True):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute(query, params)
        if fetch:
            return cursor.fetchall()

        conn.commit()
        return cursor.lastrowid
    finally:
        cursor.close()
        conn.close()
