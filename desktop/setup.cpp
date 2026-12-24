// Single-file installer for the Windows viewer. Built by desktop/setup.ps1.
//
//   setup.exe --pack <release.exe> <project root>   append the map to a copy of this program
//   release.exe                                     install with a small dialog
//   release.exe --silent [--dir <folder>]           install without windows
//   Удалить.exe [--silent]                          uninstall
//
// Map files are split into blocks and compressed with LZMS from the Windows
// Compression API, so no third-party unpacker is needed. Everything is
// installed for the current user; administrator rights are not requested.
#ifndef UNICODE
#define UNICODE
#endif
#undef _WIN32_WINNT
#define _WIN32_WINNT 0x0A00
#include <windows.h>
#include <bcrypt.h>
#include <commctrl.h>
#include <shellapi.h>
#include <shlobj.h>
#include <shobjidl.h>
#include <algorithm>
#include <cstdint>
#include <cstdio>
#include <cstring>
#include <string>
#include <vector>
using std::vector;using std::wstring;using std::min;using std::max;
typedef uint32_t u32;typedef uint64_t u64;typedef uint8_t u8;

static const wchar_t* APP=L"Чусовой";
static const wchar_t* EXE=L"Чусовой.exe";
static const wchar_t* DATA=L"Чусовой — данные";
static const wchar_t* REMOVER=L"Удалить.exe";
static const wchar_t* KEY=L"Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Chusovoy";
static const wchar_t* VERSION=L"1.1.0";
static const wchar_t* FILES[]={L"guide.bin",L"land.bin",L"hills.bin",L"town.bin",L"extras.bin",L"paths.bin",
  L"forest.bin",L"raster.raw",L"textures.raw",L"addtex.raw",L"plan.raw",L"peak.raw",L"west.raw",L"motion.raw",
  L"interior.bin",L"verge.bin"};
static const u32 BLOCK=32u<<20;
static const u64 MAGIC=0x3150555445534843ull;

struct Block{u64 at;u32 packed,size;u8 sum[32];};
struct Item{wstring name;u64 size;vector<Block> blocks;};
struct Footer{u64 magic,stub,index,length;};
struct Package{vector<Item> items;u64 stub=0,total=0;vector<u8> index;};

// ---- Windows Compression API, resolved at run time ----
typedef void* Codec;
static BOOL (WINAPI *createCompressor)(DWORD,void*,Codec*);
static BOOL (WINAPI *tuneCompressor)(Codec,int,void*,SIZE_T);
static BOOL (WINAPI *compress)(Codec,const void*,SIZE_T,void*,SIZE_T,SIZE_T*);
static BOOL (WINAPI *closeCompressor)(Codec);
static BOOL (WINAPI *createDecompressor)(DWORD,void*,Codec*);
static BOOL (WINAPI *decompress)(Codec,const void*,SIZE_T,void*,SIZE_T,SIZE_T*);
static BOOL (WINAPI *closeDecompressor)(Codec);
static const DWORD LZMS=5;
template<class F> static bool bind(HMODULE m,const char* name,F& f){f=(F)(void*)GetProcAddress(m,name);return f!=nullptr;}
static bool loadCodec(){
  HMODULE m=LoadLibraryExW(L"cabinet.dll",nullptr,LOAD_LIBRARY_SEARCH_SYSTEM32);
  return m&&bind(m,"CreateCompressor",createCompressor)&&bind(m,"SetCompressorInformation",tuneCompressor)
    &&bind(m,"Compress",compress)&&bind(m,"CloseCompressor",closeCompressor)
    &&bind(m,"CreateDecompressor",createDecompressor)&&bind(m,"Decompress",decompress)
    &&bind(m,"CloseDecompressor",closeDecompressor);
}
static bool digest(const void* p,u32 n,u8 out[32]){
  return BCryptHash(BCRYPT_SHA256_ALG_HANDLE,nullptr,0,(PUCHAR)p,n,out,32)>=0;
}

// ---- Files ----
static bool readAt(HANDLE f,u64 at,void* p,u32 n){
  OVERLAPPED o{};o.Offset=(DWORD)at;o.OffsetHigh=(DWORD)(at>>32);DWORD got=0;
  return ReadFile(f,p,n,&got,&o)&&got==n;
}
static bool writeAt(HANDLE f,u64 at,const void* p,u32 n){
  OVERLAPPED o{};o.Offset=(DWORD)at;o.OffsetHigh=(DWORD)(at>>32);DWORD put=0;
  return WriteFile(f,p,n,&put,&o)&&put==n;
}
static HANDLE openRead(const wstring& p){
  return CreateFileW(p.c_str(),GENERIC_READ,FILE_SHARE_READ,nullptr,OPEN_EXISTING,FILE_ATTRIBUTE_NORMAL,nullptr);
}
static u64 length(HANDLE f){LARGE_INTEGER n{};GetFileSizeEx(f,&n);return n.QuadPart;}
static wstring self(){wchar_t b[32768];DWORD n=GetModuleFileNameW(nullptr,b,32768);return wstring(b,n);}
static wstring parent(const wstring& p){auto i=p.find_last_of(L'\\');return i==wstring::npos?L"":p.substr(0,i);}
static bool exists(const wstring& p){return GetFileAttributesW(p.c_str())!=INVALID_FILE_ATTRIBUTES;}
static wstring known(REFKNOWNFOLDERID id){
  PWSTR p=nullptr;wstring r;if(SUCCEEDED(SHGetKnownFolderPath(id,0,nullptr,&p)))r=p;CoTaskMemFree(p);return r;
}

// ---- Package index ----
static void put(vector<u8>& b,const void* p,size_t n){b.insert(b.end(),(const u8*)p,(const u8*)p+n);}
static vector<u8> encode(const vector<Item>& items){
  vector<u8> b;u32 n=(u32)items.size();put(b,&n,4);
  for(auto& it:items){
    n=(u32)it.name.size();put(b,&n,4);put(b,it.name.data(),n*2);put(b,&it.size,8);
    n=(u32)it.blocks.size();put(b,&n,4);
    for(auto& k:it.blocks){put(b,&k.at,8);put(b,&k.packed,4);put(b,&k.size,4);put(b,k.sum,32);}
  }
  return b;
}
static bool decode(const vector<u8>& b,Package& p){
  size_t at=0;auto get=[&](void* d,size_t n){if(b.size()-at<n)return false;memcpy(d,&b[at],n);at+=n;return true;};
  u32 files;if(!get(&files,4)||files>100)return false;
  for(u32 i=0;i<files;i++){
    Item it;u32 n;if(!get(&n,4)||!n||n>200)return false;
    it.name.resize(n);if(!get(&it.name[0],n*2)||it.name.find(L"..")!=wstring::npos||it.name.find(L':')!=wstring::npos)return false;
    if(!get(&it.size,8)||!get(&n,4)||n>100000)return false;
    u64 sum=0;
    for(u32 j=0;j<n;j++){
      Block k;if(!get(&k.at,8)||!get(&k.packed,4)||!get(&k.size,4)||!get(k.sum,32)||!k.size||k.size>BLOCK)return false;
      sum+=k.size;it.blocks.push_back(k);
    }
    if(n&&sum!=it.size)return false;
    p.total+=it.size;p.items.push_back(it);
  }
  return at==b.size();
}
static bool openPackage(HANDLE f,Package& p){
  Footer t;u64 n=length(f);
  if(n<sizeof t||!readAt(f,n-sizeof t,&t,sizeof t)||t.magic!=MAGIC)return false;
  if(t.length>(16u<<20)||t.index+t.length+sizeof t!=n||t.stub>t.index)return false;
  p.stub=t.stub;p.index.resize(t.length);
  return readAt(f,t.index,p.index.data(),(u32)t.length)&&decode(p.index,p);
}

// ---- Packing ----
struct PackTask{HANDLE in;Item* item;u32 block;};
static vector<PackTask> tasks;static volatile LONG nextTask=0;static volatile LONG failed=0;
static HANDLE packOut;static SRWLOCK tailLock=SRWLOCK_INIT;static u64 tail=0;static volatile LONG64 packedIn=0;
static DWORD WINAPI packer(void*){
  vector<u8> raw(BLOCK),out(BLOCK+(4u<<20));Codec c=nullptr;DWORD size=BLOCK;
  if(!createCompressor(LZMS,nullptr,&c)||!tuneCompressor(c,1,&size,sizeof size)){failed=1;return 0;}
  while(!failed){
    LONG i=InterlockedIncrement(&nextTask)-1;if(i>=(LONG)tasks.size())break;
    auto& t=tasks[i];Block& k=t.item->blocks[t.block];SIZE_T n=0;
    if(!readAt(t.in,u64(t.block)*BLOCK,raw.data(),k.size)||!digest(raw.data(),k.size,k.sum)
      ||!compress(c,raw.data(),k.size,out.data(),out.size(),&n)){failed=1;break;}
    AcquireSRWLockExclusive(&tailLock);k.at=tail;tail+=n;ReleaseSRWLockExclusive(&tailLock);
    k.packed=(u32)n;if(!writeAt(packOut,k.at,out.data(),(u32)n))failed=1;
    InterlockedExchangeAdd64(&packedIn,k.size);
  }
  closeCompressor(c);return 0;
}
static int pack(const wstring& target,const wstring& root){
  if(!loadCodec())return 2;
  HANDLE me=openRead(self());u64 stub=length(me);vector<u8> code(stub);
  if(me==INVALID_HANDLE_VALUE||!readAt(me,0,code.data(),(u32)stub))return 2;CloseHandle(me);
  packOut=CreateFileW(target.c_str(),GENERIC_WRITE,0,nullptr,CREATE_ALWAYS,FILE_ATTRIBUTE_NORMAL,nullptr);
  if(packOut==INVALID_HANDLE_VALUE||!writeAt(packOut,0,code.data(),(u32)stub))return 3;
  tail=stub;vector<Item> items;vector<HANDLE> inputs;
  auto add=[&](const wstring& name){
    HANDLE f=openRead(root+L"\\"+name);if(f==INVALID_HANDLE_VALUE)return false;
    Item it;it.name=name;it.size=length(f);
    for(u64 at=0;at<it.size;at+=BLOCK){Block k{};k.size=(u32)min<u64>(BLOCK,it.size-at);it.blocks.push_back(k);}
    items.push_back(it);inputs.push_back(f);return it.size>0;
  };
  if(!add(EXE))return 4;
  for(auto n:FILES)if(!add(wstring(DATA)+L"\\"+n))return 4;
  for(size_t i=0;i<items.size();i++)for(u32 b=0;b<items[i].blocks.size();b++)tasks.push_back({inputs[i],&items[i],b});
  SYSTEM_INFO s;GetSystemInfo(&s);int n=max(2,min(16,(int)s.dwNumberOfProcessors*3/4));
  SetPriorityClass(GetCurrentProcess(),BELOW_NORMAL_PRIORITY_CLASS);
  vector<HANDLE> th;for(int i=0;i<n;i++)th.push_back(CreateThread(nullptr,0,packer,nullptr,0,nullptr));
  WaitForMultipleObjects((DWORD)th.size(),th.data(),TRUE,INFINITE);
  if(failed)return 5;
  auto index=encode(items);Footer t{MAGIC,stub,tail,index.size()};
  if(!writeAt(packOut,tail,index.data(),(u32)index.size())||!writeAt(packOut,tail+index.size(),&t,sizeof t))return 6;
  CloseHandle(packOut);return 0;
}

// ---- Installing ----
struct Install{
  Package pack;wstring dir,error;HANDLE src=INVALID_HANDLE_VALUE;vector<HANDLE> out;
  vector<std::pair<u32,u32>> list;volatile LONG next=0,stop=0,done=0;volatile LONG64 bytes=0;
};
static Install job;
static void explain(const wchar_t* s){
  static SRWLOCK l=SRWLOCK_INIT;AcquireSRWLockExclusive(&l);
  if(job.error.empty())job.error=s;ReleaseSRWLockExclusive(&l);InterlockedExchange(&job.stop,1);
}
static DWORD WINAPI unpacker(void*){
  vector<u8> in,out(BLOCK);Codec c=nullptr;
  if(!createDecompressor(LZMS,nullptr,&c)){explain(L"Не удалось запустить распаковку Windows.");return 0;}
  while(!job.stop){
    LONG i=InterlockedIncrement(&job.next)-1;if(i>=(LONG)job.list.size())break;
    auto [f,b]=job.list[i];Block& k=job.pack.items[f].blocks[b];SIZE_T n=0;u8 sum[32];
    in.resize(k.packed);
    if(!readAt(job.src,k.at,in.data(),k.packed)||!decompress(c,in.data(),k.packed,out.data(),k.size,&n)||n!=k.size
      ||!digest(out.data(),k.size,sum)||memcmp(sum,k.sum,32)){
      explain(L"Файл установки повреждён. Скачайте его ещё раз.");break;}
    if(!writeAt(job.out[f],u64(b)*BLOCK,out.data(),k.size)){explain(L"Не удалось записать файлы. Проверьте свободное место.");break;}
    InterlockedExchangeAdd64(&job.bytes,k.size);
  }
  closeDecompressor(c);return 0;
}
static bool shortcut(const wstring& link,const wstring& target,const wstring& folder){
  IShellLinkW* s=nullptr;IPersistFile* f=nullptr;bool ok=false;
  if(FAILED(CoCreateInstance(CLSID_ShellLink,nullptr,CLSCTX_INPROC_SERVER,IID_PPV_ARGS(&s))))return false;
  s->SetPath(target.c_str());s->SetWorkingDirectory(folder.c_str());s->SetDescription(L"Трёхмерная карта города Чусовой");
  if(SUCCEEDED(s->QueryInterface(IID_PPV_ARGS(&f)))){ok=SUCCEEDED(f->Save(link.c_str(),TRUE));f->Release();}
  s->Release();return ok;
}
static wstring shortcutTarget(const wstring& link){
  IShellLinkW* s=nullptr;IPersistFile* f=nullptr;wchar_t b[32768]=L"";
  if(FAILED(CoCreateInstance(CLSID_ShellLink,nullptr,CLSCTX_INPROC_SERVER,IID_PPV_ARGS(&s))))return L"";
  if(SUCCEEDED(s->QueryInterface(IID_PPV_ARGS(&f)))){
    if(SUCCEEDED(f->Load(link.c_str(),STGM_READ)))s->GetPath(b,32768,nullptr,SLGP_RAWPATH);f->Release();}
  s->Release();return b;
}
static vector<wstring> links(){
  vector<wstring> r;for(auto id:{&FOLDERID_Programs,&FOLDERID_Desktop}){auto d=known(*id);if(!d.empty())r.push_back(d+L"\\"+APP+L".lnk");}
  return r;
}
static void setText(HKEY k,const wchar_t* n,const wstring& v){RegSetValueExW(k,n,0,REG_SZ,(const BYTE*)v.c_str(),DWORD(v.size()*2+2));}
static void setNumber(HKEY k,const wchar_t* n,DWORD v){RegSetValueExW(k,n,0,REG_DWORD,(const BYTE*)&v,4);}
static wstring installed(){
  wchar_t b[32768];DWORD n=sizeof b;
  return RegGetValueW(HKEY_CURRENT_USER,KEY,L"InstallLocation",RRF_RT_REG_SZ,nullptr,b,&n)==0?b:L"";
}
// The uninstaller is this program with only the list of installed files attached.
static bool writeRemover(const wstring& path){
  vector<u8> code(job.pack.stub);if(!readAt(job.src,0,code.data(),(u32)code.size()))return false;
  Footer t{MAGIC,job.pack.stub,job.pack.stub,job.pack.index.size()};
  HANDLE f=CreateFileW(path.c_str(),GENERIC_WRITE,0,nullptr,CREATE_ALWAYS,FILE_ATTRIBUTE_NORMAL,nullptr);
  if(f==INVALID_HANDLE_VALUE)return false;
  bool ok=writeAt(f,0,code.data(),(u32)code.size())&&writeAt(f,t.stub,job.pack.index.data(),(u32)t.length)
    &&writeAt(f,t.stub+t.length,&t,sizeof t);
  CloseHandle(f);return ok;
}
static DWORD WINAPI installer(void*){
  CoInitializeEx(nullptr,COINIT_APARTMENTTHREADED);
  auto& items=job.pack.items;auto full=[&](size_t i){return job.dir+L"\\"+items[i].name;};
  auto finish=[&](){
    for(auto h:job.out)if(h!=INVALID_HANDLE_VALUE)CloseHandle(h);job.out.clear();
  };
  if(!loadCodec())explain(L"Нужна Windows 10 или новее.");
  if(!job.stop){
    int e=SHCreateDirectoryExW(nullptr,(job.dir+L"\\"+DATA).c_str(),nullptr);
    if(e!=ERROR_SUCCESS&&e!=ERROR_ALREADY_EXISTS&&e!=ERROR_FILE_EXISTS)explain(L"Не удалось создать папку. Выберите другую.");
  }
  ULARGE_INTEGER room{};
  if(!job.stop&&GetDiskFreeSpaceExW(job.dir.c_str(),&room,nullptr,nullptr)&&room.QuadPart<job.pack.total+(256u<<20))
    explain(L"На диске мало места. Для установки освободите 12 ГБ.");
  for(size_t i=0;i<items.size()&&!job.stop;i++){
    HANDLE f=CreateFileW((full(i)+L".part").c_str(),GENERIC_WRITE,0,nullptr,CREATE_ALWAYS,FILE_ATTRIBUTE_NORMAL,nullptr);
    job.out.push_back(f);LARGE_INTEGER n;n.QuadPart=items[i].size;
    if(f==INVALID_HANDLE_VALUE||!SetFilePointerEx(f,n,nullptr,FILE_BEGIN)||!SetEndOfFile(f))explain(L"Не удалось записать файлы в эту папку.");
    for(u32 b=0;b<items[i].blocks.size();b++)job.list.push_back({(u32)i,b});
  }
  if(!job.stop){
    SYSTEM_INFO s;GetSystemInfo(&s);int n=max(1,min(8,(int)s.dwNumberOfProcessors-1));
    vector<HANDLE> th;for(int i=0;i<n;i++)th.push_back(CreateThread(nullptr,0,unpacker,nullptr,0,nullptr));
    WaitForMultipleObjects((DWORD)th.size(),th.data(),TRUE,INFINITE);for(auto h:th)CloseHandle(h);
  }
  finish();
  // Only a completely unpacked and verified set replaces the previous version.
  if(!job.stop){
    HANDLE test=CreateFileW((job.dir+L"\\"+EXE).c_str(),GENERIC_WRITE,0,nullptr,OPEN_EXISTING,0,nullptr);
    if(test==INVALID_HANDLE_VALUE&&GetLastError()!=ERROR_FILE_NOT_FOUND)explain(L"Чусовой сейчас открыт. Закройте его и запустите установку ещё раз.");
    else if(test!=INVALID_HANDLE_VALUE)CloseHandle(test);
  }
  for(size_t i=0;i<items.size()&&!job.stop;i++)
    if(!MoveFileExW((full(i)+L".part").c_str(),full(i).c_str(),MOVEFILE_REPLACE_EXISTING))
      explain(L"Не удалось заменить файлы. Закройте Чусовой и запустите установку ещё раз.");
  if(!job.stop&&!writeRemover(job.dir+L"\\"+REMOVER))explain(L"Не удалось записать программу удаления.");
  if(job.stop){
    for(size_t i=0;i<items.size();i++)DeleteFileW((full(i)+L".part").c_str());
    RemoveDirectoryW((job.dir+L"\\"+DATA).c_str());RemoveDirectoryW(job.dir.c_str());
  }else{
    for(auto& l:links())shortcut(l,job.dir+L"\\"+EXE,job.dir);
    HKEY k;
    if(RegCreateKeyExW(HKEY_CURRENT_USER,KEY,0,nullptr,0,KEY_WRITE,nullptr,&k,nullptr)==0){
      setText(k,L"DisplayName",L"Чусовой — трёхмерная карта");setText(k,L"DisplayVersion",VERSION);
      setText(k,L"DisplayIcon",job.dir+L"\\"+EXE);setText(k,L"InstallLocation",job.dir);setText(k,L"Publisher",L"belkindg");
      setText(k,L"UninstallString",L"\""+job.dir+L"\\"+REMOVER+L"\"");
      setText(k,L"QuietUninstallString",L"\""+job.dir+L"\\"+REMOVER+L"\" --silent");
      setNumber(k,L"EstimatedSize",DWORD(job.pack.total>>10));setNumber(k,L"NoModify",1);setNumber(k,L"NoRepair",1);
      RegCloseKey(k);
    }
  }
  CoUninitialize();InterlockedExchange(&job.done,1);return 0;
}

// ---- Uninstalling ----
static int removeFrom(const wstring& dir,const Package& p){
  if(!exists(dir+L"\\"+REMOVER)&&!exists(dir+L"\\"+EXE))return 7;
  // Refuse to remove half of a running program.
  if(exists(dir+L"\\"+EXE)&&!DeleteFileW((dir+L"\\"+EXE).c_str()))return 8;
  for(auto& it:p.items)DeleteFileW((dir+L"\\"+it.name).c_str());
  for(int i=0;i<40&&exists(dir+L"\\"+REMOVER)&&!DeleteFileW((dir+L"\\"+REMOVER).c_str());i++)Sleep(250);
  RemoveDirectoryW((dir+L"\\"+DATA).c_str());RemoveDirectoryW(dir.c_str()); // only when empty
  for(auto& l:links())if(_wcsicmp(shortcutTarget(l).c_str(),(dir+L"\\"+EXE).c_str())==0)DeleteFileW(l.c_str());
  if(_wcsicmp(installed().c_str(),dir.c_str())==0)RegDeleteKeyW(HKEY_CURRENT_USER,KEY);
  return 0;
}

// ---- Windows ----
static wstring gigabytes(u64 n){
  wchar_t s[32];swprintf(s,32,L"%.1f",n/1e9);wstring r=s;for(auto& c:r)if(c==L'.')c=L',';return r;
}
static int ask(const wchar_t* title,const wstring& text,const wchar_t* yes,const wchar_t* other,PCWSTR icon,DWORD last=TDCBF_CANCEL_BUTTON){
  TASKDIALOG_BUTTON b[]={{100,yes},{101,other}};
  TASKDIALOGCONFIG c{sizeof c};c.hInstance=GetModuleHandleW(nullptr);c.dwFlags=TDF_ALLOW_DIALOG_CANCELLATION|TDF_SIZE_TO_CONTENT;
  c.pszWindowTitle=APP;c.pszMainInstruction=title;c.pszContent=text.c_str();c.pszMainIcon=icon;
  if(!icon){c.dwFlags|=TDF_USE_HICON_MAIN;c.hMainIcon=LoadIconW(c.hInstance,MAKEINTRESOURCEW(1));}
  c.pButtons=b;c.cButtons=yes?(other?2:1):0;c.dwCommonButtons=yes?last:TDCBF_OK_BUTTON;c.nDefaultButton=yes?100:IDOK;
  int r=IDCANCEL;TaskDialogIndirect(&c,&r,nullptr,nullptr);return r;
}
static bool choose(wstring& dir){
  IFileOpenDialog* d=nullptr;bool ok=false;
  if(FAILED(CoCreateInstance(CLSID_FileOpenDialog,nullptr,CLSCTX_INPROC_SERVER,IID_PPV_ARGS(&d))))return false;
  DWORD o=0;d->GetOptions(&o);d->SetOptions(o|FOS_PICKFOLDERS|FOS_FORCEFILESYSTEM);d->SetTitle(L"Где установить Чусовой");
  IShellItem* i=nullptr;PWSTR p=nullptr;
  if(SUCCEEDED(d->Show(nullptr))&&SUCCEEDED(d->GetResult(&i))){
    if(SUCCEEDED(i->GetDisplayName(SIGDN_FILESYSPATH,&p))){
      dir=p;CoTaskMemFree(p);while(!dir.empty()&&dir.back()==L'\\')dir.pop_back();
      auto last=dir.substr(dir.find_last_of(L'\\')+1);if(_wcsicmp(last.c_str(),APP))dir+=wstring(L"\\")+APP;ok=true;
    }
    i->Release();
  }
  d->Release();return ok;
}
static HRESULT CALLBACK progress(HWND h,UINT u,WPARAM w,LPARAM,LONG_PTR){
  if(u==TDN_CREATED)SendMessageW(h,TDM_SET_PROGRESS_BAR_RANGE,0,MAKELPARAM(0,1000));
  if(u==TDN_TIMER){
    SendMessageW(h,TDM_SET_PROGRESS_BAR_POS,WPARAM(job.pack.total?job.bytes*1000/(LONG64)job.pack.total:0),0);
    auto s=L"Распаковано "+gigabytes(job.bytes)+L" из "+gigabytes(job.pack.total)+L" ГБ";
    SendMessageW(h,TDM_UPDATE_ELEMENT_TEXT,TDE_CONTENT,(LPARAM)s.c_str());
    if(job.done)SendMessageW(h,TDM_CLICK_BUTTON,IDCANCEL,0);
  }
  if(u==TDN_BUTTON_CLICKED&&w==IDCANCEL&&!job.done){explain(L"Установка отменена.");return S_FALSE;}
  return S_OK;
}
static int install(bool silent){
  if(!silent){
    if(job.dir.empty())job.dir=installed();
    if(job.dir.empty())job.dir=known(FOLDERID_UserProgramFiles)+L"\\"+APP;
    for(;;){
      int r=ask(L"Установить Чусовой?",L"Трёхмерная карта города для Windows.\n\nПапка: "+job.dir+L"\nМесто на диске: "+gigabytes(job.pack.total)+L" ГБ"
        +L"\nВидеокарта с Direct3D 11, рекомендуется 8 ГБ видеопамяти",L"Установить",L"Другая папка…",nullptr);
      if(r==100)break;if(r!=101)return 1;choose(job.dir);
    }
  }
  if(job.dir.empty())job.dir=known(FOLDERID_UserProgramFiles)+L"\\"+APP;
  HANDLE t=CreateThread(nullptr,0,installer,nullptr,0,nullptr);
  if(!silent){
    TASKDIALOGCONFIG c{sizeof c};c.hInstance=GetModuleHandleW(nullptr);
    c.dwFlags=TDF_SHOW_PROGRESS_BAR|TDF_CALLBACK_TIMER|TDF_USE_HICON_MAIN;c.hMainIcon=LoadIconW(c.hInstance,MAKEINTRESOURCEW(1));
    c.pszWindowTitle=APP;c.pszMainInstruction=L"Устанавливаем Чусовой";c.pszContent=L"Подготовка";c.dwCommonButtons=TDCBF_CANCEL_BUTTON;
    c.pfCallback=progress;TaskDialogIndirect(&c,nullptr,nullptr,nullptr);
  }
  WaitForSingleObject(t,INFINITE);CloseHandle(t);
  if(job.stop){if(!silent)ask(L"Чусовой не установлен",job.error,nullptr,nullptr,TD_ERROR_ICON);return 9;}
  if(!silent&&ask(L"Чусовой установлен",L"Ярлыки добавлены на рабочий стол и в меню «Пуск». Удалить программу можно в «Параметрах» Windows.",
      L"Запустить",nullptr,nullptr,TDCBF_CLOSE_BUTTON)==100)
    ShellExecuteW(nullptr,L"open",(job.dir+L"\\"+EXE).c_str(),nullptr,job.dir.c_str(),SW_SHOWNORMAL);
  return 0;
}

int WINAPI wWinMain(HINSTANCE,HINSTANCE,LPWSTR,int){
  SetDefaultDllDirectories(LOAD_LIBRARY_SEARCH_SYSTEM32);
  CoInitializeEx(nullptr,COINIT_APARTMENTTHREADED);
  int n=0;LPWSTR* a=CommandLineToArgvW(GetCommandLineW(),&n);bool silent=false;wstring from;DWORD wait=0;
  if(n==4&&!wcscmp(a[1],L"--pack"))return pack(a[2],a[3]);
  for(int i=1;i<n;i++){
    if(!wcscmp(a[i],L"--silent"))silent=true;
    if(!wcscmp(a[i],L"--dir")&&i+1<n)job.dir=a[++i];
    if(!wcscmp(a[i],L"--remove")&&i+2<n){from=a[i+1];wait=(DWORD)_wtoi(a[i+2]);i+=2;}
  }
  while(!job.dir.empty()&&job.dir.back()==L'\\')job.dir.pop_back();
  job.src=openRead(self());
  if(job.src==INVALID_HANDLE_VALUE||!openPackage(job.src,job.pack)){
    if(!silent)ask(L"Файл установки неполный",L"Скачайте его ещё раз.",nullptr,nullptr,TD_ERROR_ICON);return 2;}
  bool whole=length(job.src)>job.pack.stub+job.pack.index.size()+sizeof(Footer);
  if(whole)return install(silent);
  if(from.empty()){
    // Continue from a temporary copy, a running program cannot delete itself.
    auto dir=parent(self());
    if(!silent&&ask(L"Удалить Чусовой?",L"Будет удалена программа и её карта из папки:\n"+dir,L"Удалить",nullptr,nullptr)!=100)return 1;
    wchar_t t[MAX_PATH+1];GetTempPathW(MAX_PATH+1,t);wstring copy=wstring(t)+L"chusovoy-remove.exe";
    if(!CopyFileW(self().c_str(),copy.c_str(),FALSE))return 3;
    wstring line=L"\""+copy+L"\" --remove \""+dir+L"\" "+std::to_wstring(GetCurrentProcessId())+(silent?L" --silent":L"");
    STARTUPINFOW s{sizeof s};PROCESS_INFORMATION p{};
    if(!CreateProcessW(copy.c_str(),&line[0],nullptr,nullptr,FALSE,0,nullptr,t,&s,&p))return 3;
    return 0;
  }
  if(HANDLE h=OpenProcess(SYNCHRONIZE,FALSE,wait)){WaitForSingleObject(h,20000);CloseHandle(h);}
  int r=removeFrom(from,job.pack);
  if(!silent){
    if(r==8)ask(L"Чусовой сейчас открыт",L"Закройте его и повторите удаление.",nullptr,nullptr,TD_ERROR_ICON);
    else if(!r)ask(L"Чусовой удалён",L"",nullptr,nullptr,nullptr);
  }
  return r;
}
