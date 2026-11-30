from pwdlib import PasswordHash
from backend.database import execute_query

ph = PasswordHash.recommended()

def authenticate_user(username, password):
    if not username or not password:
        return None

    username = str(username).strip()
    if not username:
        return None

    result = execute_query("""
    SELECT
        id, username, password
    FROM
        users
    WHERE
        username = %s""",
        (username,),
    )
    if not result:
        return None

    user = result[0]
    hashed_password = user["password"]
    if (
        not hashed_password
        or not ph.hashers[0].identify(hashed_password)
        or not ph.verify(str(password), hashed_password)
    ):
        return None

    return {
        "id": user["id"],
        "username": user["username"],
    }
