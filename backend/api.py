import backend.models.user as user_model

def _response(data=None, success=True, message=None):
    return {
        "success": success,
        "message": message,
        "data": data,
    }

def login(username, password):
    if not username or not password or not str(username).strip():
        return _response(success=False, message="Username dan password wajib diisi.")

    user = user_model.authenticate_user(username, password)
    if not user:
        return _response(success=False, message="Username atau password salah.")

    return _response(data=user, message="Login berhasil.")