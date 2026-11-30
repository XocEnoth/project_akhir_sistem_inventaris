import webview
import backend.api as Api

webview.create_window(
    title="Sistem Inventaris",
    url="http://localhost:5173",
    js_api=Api,
    min_size=(1024, 600),
    maximized=True,
    resizable=True,
)

webview.start(debug=False)