#include "win32_window.h"
#include "resource.h"

namespace {
constexpr const wchar_t kWindowClassName[] = L"DRACO_CALCULATOR_WIN32_WINDOW";
}

Win32Window::Win32Window() {}
Win32Window::~Win32Window() { Destroy(); }

bool Win32Window::Create(const std::wstring& title, const Point& origin, const Size& size) {
  Destroy();
  WNDCLASS wc = {};
  wc.lpfnWndProc = WndProc;
  wc.hInstance = GetModuleHandle(nullptr);
  wc.lpszClassName = kWindowClassName;
  wc.hIcon = LoadIcon(wc.hInstance, MAKEINTRESOURCE(IDI_APP_ICON));
  wc.hCursor = LoadCursor(nullptr, IDC_ARROW);
  RegisterClass(&wc);

  window_handle_ = CreateWindowEx(
      0, kWindowClassName, title.c_str(), WS_OVERLAPPEDWINDOW,
      origin.x, origin.y, size.width, size.height, nullptr, nullptr, wc.hInstance, this);
  if (!window_handle_) return false;
  return OnCreate();
}

bool Win32Window::Show() {
  return ShowWindow(window_handle_, SW_SHOWNORMAL);
}

void Win32Window::Destroy() {
  if (window_handle_) {
    DestroyWindow(window_handle_);
    window_handle_ = nullptr;
  }
}

HWND Win32Window::GetHandle() { return window_handle_; }

void Win32Window::SetChildContent(HWND content) {
  child_content_ = content;
  SetParent(content, window_handle_);
  RECT r = GetClientArea();
  MoveWindow(content, r.left, r.top, r.right - r.left, r.bottom - r.top, TRUE);
  SetFocus(content);
}

void Win32Window::SetQuitOnClose(bool quit_on_close) { quit_on_close_ = quit_on_close; }

RECT Win32Window::GetClientArea() {
  RECT r;
  GetClientRect(window_handle_, &r);
  return r;
}

bool Win32Window::OnCreate() { return true; }
void Win32Window::OnDestroy() { if (quit_on_close_) PostQuitMessage(0); }

LRESULT Win32Window::MessageHandler(HWND hwnd, UINT const msg, WPARAM const wp, LPARAM const lp) noexcept {
  switch (msg) {
    case WM_SIZE:
      if (child_content_) {
        RECT r = GetClientArea();
        MoveWindow(child_content_, r.left, r.top, r.right - r.left, r.bottom - r.top, TRUE);
      }
      return 0;
    case WM_DESTROY:
      window_handle_ = nullptr;
      OnDestroy();
      return 0;
  }
  return DefWindowProc(hwnd, msg, wp, lp);
}

LRESULT CALLBACK Win32Window::WndProc(HWND const hwnd, UINT const msg, WPARAM const wp, LPARAM const lp) noexcept {
  if (msg == WM_NCCREATE) {
    auto cs = reinterpret_cast<CREATESTRUCT*>(lp);
    auto self = static_cast<Win32Window*>(cs->lpCreateParams);
    SetWindowLongPtr(hwnd, GWLP_USERDATA, reinterpret_cast<LONG_PTR>(self));
    self->window_handle_ = hwnd;
  } else if (auto self = reinterpret_cast<Win32Window*>(GetWindowLongPtr(hwnd, GWLP_USERDATA))) {
    return self->MessageHandler(hwnd, msg, wp, lp);
  }
  return DefWindowProc(hwnd, msg, wp, lp);
}
