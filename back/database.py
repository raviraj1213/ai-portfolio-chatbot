
import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).parent / "chat.db"


def get_connection():
    conn = sqlite3.connect(DB_PATH, timeout=10)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with get_connection() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS messages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                session_id TEXT NOT NULL,
                role TEXT NOT NULL CHECK(role IN ('user', 'assistant')),
                content TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        conn.execute("""
            CREATE INDEX IF NOT EXISTS idx_messages_session
            ON messages(session_id, id)
        """)


def get_history(session_id):
    with get_connection() as conn:
        rows = conn.execute("""
            SELECT role, content
            FROM messages
            WHERE session_id = ?
            ORDER BY id ASC
        """, (session_id,)).fetchall()

    return [
        {"role": row["role"], "content": row["content"]}
        for row in rows
    ]


def save_exchange(session_id, user_message, assistant_message):
    with get_connection() as conn:
        conn.executemany("""
            INSERT INTO messages (session_id, role, content)
            VALUES (?, ?, ?)
        """, [
            (session_id, "user", user_message),
            (session_id, "assistant", assistant_message)
        ])


def clear_history(session_id):
    with get_connection() as conn:
        conn.execute(
            "DELETE FROM messages WHERE session_id = ?",
            (session_id,)
        )
