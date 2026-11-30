def _response(data=None, success=True, message=None):
    return {
        "success": success,
        "message": message,
        "data": data,
    }
