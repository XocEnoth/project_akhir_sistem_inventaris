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
    cursor.execute(query, params)

    if fetch:
        result = cursor.fetchall()
        cursor.close()
        conn.close()
        return result

    conn.commit()
    last_id = cursor.lastrowid
    cursor.close()
    conn.close()
    return last_id
