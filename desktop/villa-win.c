// Windows x64 / WebView2 Evergreen. No local server, browser tabs or Node.
#define UNICODE
#define _UNICODE
#define COBJMACROS
#undef _WIN32_WINNT
#define _WIN32_WINNT 0x0A00
#include <windows.h>
#include <shlobj.h>
#include <shlwapi.h>
#include <strsafe.h>
#include "WebView2.h"

static HWND win;
static ICoreWebView2Controller *controller;
static WCHAR root[MAX_PATH],profile[MAX_PATH];
static const WCHAR title[]=L"H2O.AI - Villa Cuenca";
static const WCHAR url[]=L"https://villa-cuenca.invalid/index.html";
static const WCHAR runtimeError[]=L"No se pudo iniciar el motor de pantalla. Instala o repara Microsoft Edge WebView2 Runtime (x64) y vuelve a abrir el juego.";
static HRESULT fail(LPCWSTR msg){
 MessageBoxW(win,msg,title,MB_OK|MB_ICONERROR);
 if(win)PostMessage(win,WM_CLOSE,0,0);
 return E_FAIL;
}
static void resize(void){
 if(controller&&!IsIconic(win)){
  RECT r;GetClientRect(win,&r);ICoreWebView2Controller_put_Bounds(controller,r);
 }
}
// These immutable event sinks live throughout the process, including async startup.
#define SINK(name,T,A,B,iid) \
 static HRESULT STDMETHODCALLTYPE name##Query(T *self,REFIID riid,void **out){ \
  GUID id; if(!out)return E_POINTER;*out=NULL; \
  if(!IsEqualIID(riid,&IID_IUnknown)&&(FAILED(CLSIDFromString(iid,&id))||!IsEqualIID(riid,&id)))return E_NOINTERFACE; \
  *out=self;return S_OK; } \
 static ULONG STDMETHODCALLTYPE name##Add(T *self){(void)self;return 2;} \
 static ULONG STDMETHODCALLTYPE name##Drop(T *self){(void)self;return 1;} \
 static HRESULT STDMETHODCALLTYPE name##Invoke(T*,A,B); \
 static T##Vtbl name##Table={name##Query,name##Add,name##Drop,name##Invoke}; \
 static T name={&name##Table}; \
 static HRESULT STDMETHODCALLTYPE name##Invoke(T *self,A a,B b)

SINK(closeGame,ICoreWebView2WindowCloseRequestedEventHandler,ICoreWebView2*,IUnknown*,L"{5c19e9e0-092f-486b-affa-ca8231913039}"){
 PostMessage(win,WM_CLOSE,0,0);return S_OK;
}
SINK(navigate,ICoreWebView2NavigationStartingEventHandler,ICoreWebView2*,ICoreWebView2NavigationStartingEventArgs*,L"{9adbe429-f36d-432b-9ddc-f8881fbd76e3}"){
 LPWSTR uri=NULL;
 if(FAILED(ICoreWebView2NavigationStartingEventArgs_get_Uri(b,&uri))||!uri||lstrcmpW(uri,url))
  ICoreWebView2NavigationStartingEventArgs_put_Cancel(b,TRUE);
 CoTaskMemFree(uri);return S_OK;
}
SINK(popup,ICoreWebView2NewWindowRequestedEventHandler,ICoreWebView2*,ICoreWebView2NewWindowRequestedEventArgs*,L"{d4c185fe-c81c-4989-97af-2d3fa7ab5651}"){
 return ICoreWebView2NewWindowRequestedEventArgs_put_Handled(b,TRUE);
}
SINK(full,ICoreWebView2ContainsFullScreenElementChangedEventHandler,ICoreWebView2*,IUnknown*,L"{e45d98b1-afef-45be-8baf-6c7728867f73}"){
 static WINDOWPLACEMENT placement={sizeof(WINDOWPLACEMENT)};
 BOOL active=FALSE;ICoreWebView2_get_ContainsFullScreenElement(a,&active);
 if(active){
  MONITORINFO m={sizeof(m)};GetMonitorInfo(MonitorFromWindow(win,MONITOR_DEFAULTTONEAREST),&m);
  GetWindowPlacement(win,&placement);SetWindowLongPtr(win,GWL_STYLE,WS_POPUP|WS_VISIBLE);
  SetWindowPos(win,HWND_TOP,m.rcMonitor.left,m.rcMonitor.top,m.rcMonitor.right-m.rcMonitor.left,m.rcMonitor.bottom-m.rcMonitor.top,SWP_FRAMECHANGED);
 }else{
  SetWindowLongPtr(win,GWL_STYLE,WS_OVERLAPPEDWINDOW|WS_VISIBLE);
  SetWindowPlacement(win,&placement);
  SetWindowPos(win,NULL,0,0,0,0,SWP_FRAMECHANGED|SWP_NOMOVE|SWP_NOSIZE|SWP_NOZORDER);
 }
 resize();return S_OK;
}
SINK(created,ICoreWebView2CreateCoreWebView2ControllerCompletedHandler,HRESULT,ICoreWebView2Controller*,L"{6c4819f3-c9b7-4260-8127-c9f5bde7f68c}"){
 if(FAILED(a)||!b)return fail(runtimeError);
 controller=b;ICoreWebView2Controller_AddRef(b);
 ICoreWebView2 *view=NULL;ICoreWebView2_3 *host=NULL;GUID iid;
 CLSIDFromString(L"{A0D6DF20-3B92-416D-AA0C-437A9C727857}",&iid);
 if(FAILED(ICoreWebView2Controller_get_CoreWebView2(b,&view))||
    FAILED(ICoreWebView2_QueryInterface(view,&iid,(void**)&host)))return fail(runtimeError);
 HRESULT hr=ICoreWebView2_3_SetVirtualHostNameToFolderMapping(host,L"villa-cuenca.invalid",root,COREWEBVIEW2_HOST_RESOURCE_ACCESS_KIND_DENY);
 ICoreWebView2_3_Release(host);
 if(FAILED(hr))return fail(L"No se pudo abrir la carpeta Datos.");
 ICoreWebView2Settings *s=NULL;
 if(FAILED(ICoreWebView2_get_Settings(view,&s)))return fail(runtimeError);
 ICoreWebView2Settings_put_AreDevToolsEnabled(s,FALSE);
 ICoreWebView2Settings_put_AreDefaultContextMenusEnabled(s,FALSE);
 ICoreWebView2Settings_put_IsStatusBarEnabled(s,FALSE);
 ICoreWebView2Settings_put_IsZoomControlEnabled(s,FALSE);
 ICoreWebView2Settings_put_IsWebMessageEnabled(s,FALSE);
 ICoreWebView2Settings_put_AreHostObjectsAllowed(s,FALSE);
 ICoreWebView2Settings3 *s3=NULL;
 CLSIDFromString(L"{fdb5ab74-af33-4854-84f0-0a631deb5eba}",&iid);
 if(SUCCEEDED(ICoreWebView2Settings_QueryInterface(s,&iid,(void**)&s3))){
  ICoreWebView2Settings3_put_AreBrowserAcceleratorKeysEnabled(s3,FALSE);ICoreWebView2Settings3_Release(s3);
 }
 ICoreWebView2Settings_Release(s);
 EventRegistrationToken token;
 ICoreWebView2_add_WindowCloseRequested(view,&closeGame,&token);
 ICoreWebView2_add_ContainsFullScreenElementChanged(view,&full,&token);
 if(FAILED(ICoreWebView2_add_NavigationStarting(view,&navigate,&token))||
    FAILED(ICoreWebView2_add_NewWindowRequested(view,&popup,&token)))return fail(runtimeError);
 resize();ICoreWebView2Controller_put_IsVisible(b,TRUE);
 hr=ICoreWebView2_Navigate(view,url);ICoreWebView2_Release(view);
 ICoreWebView2Controller_MoveFocus(b,COREWEBVIEW2_MOVE_FOCUS_REASON_PROGRAMMATIC);
 return FAILED(hr)?fail(L"No se pudo iniciar Villa Cuenca."):S_OK;
}
SINK(environment,ICoreWebView2CreateCoreWebView2EnvironmentCompletedHandler,HRESULT,ICoreWebView2Environment*,L"{4e8a3389-c9d8-4bd2-b6b5-124fee6cc14d}"){
 if(FAILED(a)||!b||FAILED(ICoreWebView2Environment_CreateCoreWebView2Controller(b,win,&created)))return fail(runtimeError);
 return S_OK;
}
static LRESULT CALLBACK events(HWND h,UINT msg,WPARAM w,LPARAM l){
 switch(msg){
 case WM_SIZE:resize();return 0;
 case WM_GETMINMAXINFO:((MINMAXINFO*)l)->ptMinTrackSize=(POINT){800,600};return 0;
 case WM_SETFOCUS:if(controller)ICoreWebView2Controller_MoveFocus(controller,COREWEBVIEW2_MOVE_FOCUS_REASON_PROGRAMMATIC);return 0;
 case WM_DPICHANGED:{RECT *r=(RECT*)l;SetWindowPos(h,NULL,r->left,r->top,r->right-r->left,r->bottom-r->top,SWP_NOZORDER);return 0;}
 case WM_DESTROY:
  if(controller){ICoreWebView2Controller_Close(controller);ICoreWebView2Controller_Release(controller);controller=NULL;}
  PostQuitMessage(0);return 0;
 }
 return DefWindowProc(h,msg,w,l);
}
int WINAPI wWinMain(HINSTANCE inst,HINSTANCE prev,LPWSTR cmd,int show){
 SetProcessDpiAwarenessContext(DPI_AWARENESS_CONTEXT_PER_MONITOR_AWARE_V2);
 if(FAILED(CoInitializeEx(NULL,COINIT_APARTMENTTHREADED)))return 1;
 HWND old=FindWindow(L"VillaCuencaDemo64",NULL);
 if(old){ShowWindow(old,SW_RESTORE);SetForegroundWindow(old);return 0;}
 WCHAR loader[MAX_PATH],index[MAX_PATH];
 if(GetModuleFileName(NULL,root,MAX_PATH)>=MAX_PATH||!PathRemoveFileSpec(root)||
    !PathCombine(loader,root,L"WebView2Loader.dll")||!PathAppend(root,L"Datos")||
    !PathCombine(index,root,L"index.html")||!PathFileExists(index))
  return fail(L"Falta Datos. Conserva la carpeta Demo-Windows completa en una ruta corta.");
 if(FAILED(SHGetFolderPath(NULL,CSIDL_LOCAL_APPDATA,NULL,0,profile))||!PathAppend(profile,L"H2O.AI-VillaCuenca-Demo"))
  return fail(L"No se pudo preparar la carpeta de partida.");
 HMODULE lib=LoadLibraryEx(loader,NULL,LOAD_LIBRARY_SEARCH_DLL_LOAD_DIR|LOAD_LIBRARY_SEARCH_SYSTEM32);
 typedef HRESULT (STDAPICALLTYPE *Start)(PCWSTR,PCWSTR,ICoreWebView2EnvironmentOptions*,ICoreWebView2CreateCoreWebView2EnvironmentCompletedHandler*);
 Start start=lib?(Start)GetProcAddress(lib,"CreateCoreWebView2EnvironmentWithOptions"):NULL;
 if(!start)return fail(L"Falta WebView2Loader.dll. Extrae la carpeta completa.");
 WNDCLASS wc={0};wc.hInstance=inst;wc.lpfnWndProc=events;wc.lpszClassName=L"VillaCuencaDemo64";
 wc.hCursor=LoadCursor(NULL,IDC_ARROW);wc.hbrBackground=GetStockObject(BLACK_BRUSH);wc.hIcon=LoadIcon(inst,MAKEINTRESOURCE(1));
 if(!RegisterClass(&wc))return 1;
 win=CreateWindow(wc.lpszClassName,title,WS_OVERLAPPEDWINDOW,CW_USEDEFAULT,CW_USEDEFAULT,1280,720,NULL,NULL,inst,NULL);
 if(!win)return 1;
 ShowWindow(win,SW_SHOWMAXIMIZED);
 if(FAILED(start(NULL,profile,NULL,&environment)))return fail(runtimeError);
 MSG msg;while(GetMessage(&msg,NULL,0,0)>0){TranslateMessage(&msg);DispatchMessage(&msg);}
 CoUninitialize();return 0;
}
