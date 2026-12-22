#pragma once
// Read immutable map resources from the executable. Lengths count
// individual objects, including UTF-16 code units for display strings.
struct Embedded {
  const u8* p=nullptr;
  size_t remaining=0;
  explicit Embedded(int id) {
    auto inst=GetModuleHandleW(nullptr);
    auto entry=FindResourceW(inst,MAKEINTRESOURCEW(id),MAKEINTRESOURCEW(10));
    ensure(entry!=nullptr,"Missing city resource");
    remaining=SizeofResource(inst,entry);
    p=(const u8*)LockResource(LoadResource(inst,entry));
    ensure(p&&remaining,"Empty city resource");
  }
  const u8* take(size_t length){
    ensure(length<=remaining,"Damaged city resource");
    auto old=p;p+=length;remaining-=length;
    return old;
  }
  template<typename T> T get(){
    T v;memcpy(&v,take(sizeof(v)),sizeof(v));return v;
  }
  u32 count(u32 limit){
    u32 n=get<u32>();ensure(n<=limit,"Invalid city record count");return n;
  }
  template<typename T> void read(vector<T>& v,u32 limit){
    auto n=count(limit);
    v.resize(n);
    if(n)memcpy(v.data(),take(n*sizeof(T)),n*sizeof(T));
  }
  wstring text(){
    u32 n=count(8192);
    wstring s(n,L'\0');
    if(n)memcpy(s.data(),take(n*2),n*2);
    return s;
  }
};

