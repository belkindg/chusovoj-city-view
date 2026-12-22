#ifndef UNICODE
#define UNICODE
#endif
#include "viewer.hpp"
#include <windowsx.h>

static FILE* logFile=nullptr;
static bool verification=false;
static HWND mainWindow=nullptr;
static Viewer* app=nullptr;

void report(const char* fmt,...){
  if(!logFile)return;
  fprintf(logFile,"%.3f  ",seconds());
  va_list a;va_start(a,fmt);vfprintf(logFile,fmt,a);va_end(a);
  fputc('\n',logFile);fflush(logFile);
}
[[noreturn]] void fail(const char* s){
  report("ERROR %s",s);
  if(!verification){
    if(app)app->deactivate();
    wchar_t text[1500]={};MultiByteToWideChar(CP_UTF8,0,s,-1,text,1499);
    wstring msg=L"Не удалось открыть Чусовой.\n\n";
    if(strstr(s,".bin")||strstr(s,".raw")||strstr(s,"Map image")||strstr(s,"Data folder"))
      msg+=L"Проверьте, что рядом с приложением лежит полная папка «Чусовой — данные».\n\n";
    else msg+=L"Проверьте доступность видеокарты Direct3D 11 и свободной памяти.\n\n";
    MessageBoxW(mainWindow,(msg+text).c_str(),L"Чусовой",MB_OK|MB_ICONERROR);
  }
  exit(3);
}

static LRESULT CALLBACK proc(HWND h,UINT u,WPARAM w,LPARAM l){
  Viewer* p=app;
  if(!p)return DefWindowProcW(h,u,w,l);
  switch(u){
    case WM_CLOSE:p->deactivate();p->exiting=true;return 0;
    case WM_DESTROY:p->exiting=true;PostQuitMessage(0);return 0;
    case WM_ERASEBKGND:return 1;
    case WM_PAINT:{PAINTSTRUCT info;BeginPaint(h,&info);EndPaint(h,&info);return 0;}
    case WM_GETMINMAXINFO:{
      auto mm=(MINMAXINFO*)l;
      mm->ptMinTrackSize={688,395};return 0;
    }
    case WM_SIZE:
      if(w==SIZE_MINIMIZED)p->deactivate();
      else if(p->ready)p->resize(LOWORD(l),HIWORD(l));
      return 0;
    case WM_KILLFOCUS:p->deactivate();p->foreground=false;return 0;
    case WM_SETFOCUS:p->foreground=true;return 0;
    case WM_ENTERSIZEMOVE:case WM_ENTERMENULOOP:p->deactivate();return 0;
    case WM_CAPTURECHANGED:p->drag=0;p->held.what=Nothing;return 0;
  }
  if(!p->ready)return DefWindowProcW(h,u,w,l);
  auto pointer=[&](){return Point{GET_X_LPARAM(l)/p->ui.scale,GET_Y_LPARAM(l)/p->ui.scale};};
  switch(u){
    case WM_KEYDOWN:p->keyDown((int)w,(l&0x40000000)!=0);return 0;
    case WM_KEYUP:if(w<256)p->keys[w]=false;return 0;
    case WM_CHAR:p->input(wchar_t(w));return 0;
    case WM_MOUSEMOVE:p->mouseMove(pointer());return 0;
    case WM_LBUTTONDOWN:case WM_RBUTTONDOWN:p->mouseDown(pointer(),u==WM_RBUTTONDOWN);return 0;
    case WM_LBUTTONUP:case WM_RBUTTONUP:p->mouseUp(pointer());return 0;
    case WM_MOUSEWHEEL:{
      POINT q{GET_X_LPARAM(l),GET_Y_LPARAM(l)};ScreenToClient(h,&q);
      p->wheel({q.x/p->ui.scale,q.y/p->ui.scale},float(GET_WHEEL_DELTA_WPARAM(w))/WHEEL_DELTA);
      return 0;
    }
    case WM_SETCURSOR:
      if(LOWORD(l)==HTCLIENT){
        auto a=p->hit(p->pointer).what;
        auto icon=a==Search?IDC_IBEAM:a!=Nothing?IDC_HAND:p->drag==2?IDC_SIZEALL:IDC_ARROW;
        SetCursor(p->locked?nullptr:LoadCursorW(nullptr,icon));return TRUE;
      }
      break;
  }
  return DefWindowProcW(h,u,w,l);
}
static wstring folder(){
  wchar_t buf[32768];
  auto size=GetModuleFileNameW(nullptr,buf,32768);
  ensure(size&&size<32768,"Program path");
  wstring name(buf,size);return name.substr(0,name.rfind(L'\\'));
}
static void pump(Viewer& v){
  MSG msg;
  while(PeekMessageW(&msg,nullptr,0,0,PM_REMOVE)){
    if(msg.message==WM_QUIT){v.exiting=true;return;}
    TranslateMessage(&msg);DispatchMessageW(&msg);
  }
}
static void run(Viewer& v){
  v.present();
  double last=seconds();
  while(!v.exiting){
    pump(v);
    if(v.exiting)break;
    if(IsIconic(v.window)){
      WaitMessage();last=seconds();continue;
    }
    double now=seconds();float dt=clamp(float(now-last),0.f,.085f);last=now;
    if(v.foreground)v.advance(dt);
    v.render();v.present();
    double limit=!v.foreground?8:v.page!=Page::Scene?30:120;
    double wait=1000*(1/limit-(seconds()-now));
    if(wait>=1)MsgWaitForMultipleObjectsEx(0,nullptr,(DWORD)wait,QS_ALLINPUT,MWMO_INPUTAVAILABLE);
  }
  v.deactivate();
}
#include "verify.hpp"

int WINAPI WinMain(HINSTANCE instance,HINSTANCE,LPSTR,int mode){
  seconds();
  int argc=0;LPWSTR* argv=CommandLineToArgvW(GetCommandLineW(),&argc);
  int adapter=-1;bool software=false,bench=false;
  for(int i=1;i<argc;i++){
    if(!wcscmp(argv[i],L"--verify"))verification=true;
    if(!wcscmp(argv[i],L"--bench"))verification=bench=true;
    if(!wcscmp(argv[i],L"--adapter")&&i+1<argc)adapter=_wtoi(argv[++i]);
    if(!wcscmp(argv[i],L"--warp"))software=true;
  }
  LocalFree(argv);
  wchar_t original[32768];GetCurrentDirectoryW(32768,original);
  if(verification){
    logFile=_wfopen(bench?L"desktop-bench.log":L"desktop-check.log",L"wb");
    ensure(logFile!=nullptr,"Verification folder");
  }
  SetProcessDPIAware();
  check(CoInitializeEx(nullptr,COINIT_MULTITHREADED),"COM");
  auto dir=folder(),data=dir+L"\\Чусовой — данные";
  if(!SetCurrentDirectoryW(data.c_str())){
    ensure(verification&&SetCurrentDirectoryW(dir.c_str()),"Data folder");
  }
  WNDCLASSEXW wc{sizeof(wc)};
  wc.style=CS_HREDRAW|CS_VREDRAW;wc.lpfnWndProc=proc;
  wc.hInstance=instance;wc.hCursor=LoadCursorW(nullptr,IDC_ARROW);
  wc.hIcon=LoadIconW(instance,MAKEINTRESOURCEW(1));
  if(!wc.hIcon)wc.hIcon=LoadIconW(nullptr,IDI_APPLICATION);
  wc.hIconSm=wc.hIcon;
  wc.lpszClassName=L"ChusovoyNativeMap";
  ensure(RegisterClassExW(&wc)!=0,"Window class");
  RECT desk{};SystemParametersInfoW(SPI_GETWORKAREA,0,&desk,0);
  int width=desk.right-desk.left,height=desk.bottom-desk.top;
  int w=verification?1008:min(1500,int(width*.9f)),h=verification?492:min(900,int(height*.86f));
  RECT size{0,0,w,h};
  AdjustWindowRect(&size,WS_OVERLAPPEDWINDOW,FALSE);
  int ww=size.right-size.left,hh=size.bottom-size.top;
  mainWindow=CreateWindowExW(0,wc.lpszClassName,L"Чусовой  ·  Пермский край",WS_OVERLAPPEDWINDOW,
    desk.left+(width-ww)/2,desk.top+(height-hh)/2,ww,hh,nullptr,nullptr,instance,nullptr);
  ensure(mainWindow!=nullptr,"Window");
  {
    Viewer viewer;app=&viewer;viewer.testing=verification;viewer.path=dir;
    viewer.window=mainWindow;
    if(!verification){
      int show=mode==SW_HIDE?SW_SHOWNORMAL:mode;
      if(show==SW_SHOWNORMAL&&(width<1350||height<805))show=SW_SHOWMAXIMIZED;
      ShowWindow(mainWindow,show);UpdateWindow(mainWindow);
    }
    RECT r;GetClientRect(mainWindow,&r);
    viewer.init(mainWindow,max(1L,r.right),max(1L,r.bottom),adapter,software);
    if(verification){
      ensure(SetCurrentDirectoryW(original)!=0,"Verification folder");
      if(bench)benchmark(viewer);else verify(viewer);
    }else run(viewer);
    app=nullptr;
  }
  DestroyWindow(mainWindow);CoUninitialize();
  if(logFile)fclose(logFile);
  return 0;
}
