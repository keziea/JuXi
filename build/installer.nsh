; 词句自定义 NSIS 脚本 —— 子路由自动导航（目录页可见版）
;
; 目标：安装目录固定落在英文子目录 “CiJu” 中。
; 1) 覆盖 electron-builder 的 APP_FILENAME，使默认安装目录为
;    %LOCALAPPDATA%\Programs\CiJu；同时它内置的目录兜底也会使用 “CiJu”，
;    不会再出现 ciju-study 之类的包名目录。
; 2) InstallDir 末尾的 “CiJu” 是 NSIS 目录页“浏览”按钮的自动补全目录名：
;    用户在目录页点“浏览”并选择 E:\ 等任意目录后，路径框会立即显示
;    “E:\CiJu”，无需等安装结束才在后台创建子目录。
; 3) 因为 $INSTDIR 本身就指向 CiJu 子目录，主程序为 <安装目录>\CiJu\词句.exe，
;    桌面/开始菜单快捷方式、卸载信息里的 DisplayIcon 都会自动指向该位置；
;    卸载时整个 CiJu 子目录（含其中的卸载器）会被一并清理。

!undef APP_FILENAME
!define APP_FILENAME "CiJu"

!ifndef BUILD_UNINSTALLER
  InstallDir "$LOCALAPPDATA\Programs\CiJu"
!endif
