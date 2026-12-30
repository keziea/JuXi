; 句析自定义 NSIS 脚本 —— 子路由自动导航
;
; 安装时在用户选择的安装目录（$INSTDIR）下自动创建一个 JuXi 子目录，
; 把真正的程序文件（句析.exe、resources、locales、DLL 等）全部移入其中；
; 安装根目录只保留卸载程序与卸载图标。桌面快捷方式、开始菜单快捷方式、
; “完成”页的立即启动入口与卸载信息里的程序图标都会自动指向子目录里的主程序。

!macro customInstall
  DetailPrint "子路由自动导航：正在创建子目录 JuXi 并整理程序文件..."

  CreateDirectory "$INSTDIR\JuXi"

  ; 把安装根目录里的全部程序文件/文件夹搬进 JuXi，保留卸载器与卸载图标
  StrCpy $R0 "$INSTDIR\*.*"
  FindFirst $R1 $R2 $R0
  juxi_move_loop:
    StrCmp $R2 "" juxi_move_done
    StrCmp $R2 "." juxi_move_next
    StrCmp $R2 ".." juxi_move_next
    StrCmp $R2 "JuXi" juxi_move_next
    StrCmp $R2 "${UNINSTALL_FILENAME}" juxi_move_next
    StrCmp $R2 "uninstallerIcon.ico" juxi_move_next

    IfFileExists "$INSTDIR\$R2\*.*" juxi_move_dir juxi_move_file
  juxi_move_dir:
    Rename "$INSTDIR\$R2" "$INSTDIR\JuXi\$R2"
    Goto juxi_move_next
  juxi_move_file:
    Rename "$INSTDIR\$R2" "$INSTDIR\JuXi\$R2"
    Goto juxi_move_next
  juxi_move_next:
    FindNext $R1 $R2
    Goto juxi_move_loop
  juxi_move_done:
    FindClose $R1

  ; 主程序位置切换到子路由目录
  StrCpy $appExe "$INSTDIR\JuXi\${APP_EXECUTABLE_FILENAME}"
  DetailPrint "子路由自动导航：真实程序已放入 $INSTDIR\JuXi"

  ; 桌面快捷方式自动导航到子目录主程序
  !ifndef DO_NOT_CREATE_DESKTOP_SHORTCUT
    ${ifNot} ${isNoDesktopShortcut}
      CreateShortCut "$newDesktopLink" "$appExe" "" "$appExe" 0 "" "" "${APP_DESCRIPTION}"
      WinShell::SetLnkAUMI "$newDesktopLink" "${APP_ID}"
      ClearErrors
    ${endIf}
  !endif

  ; 开始菜单快捷方式自动导航到子目录主程序
  !ifndef DO_NOT_CREATE_START_MENU_SHORTCUT
    ${if} ${FileExists} "$newStartMenuLink"
      CreateShortCut "$newStartMenuLink" "$appExe" "" "$appExe" 0 "" "" "${APP_DESCRIPTION}"
      WinShell::SetLnkAUMI "$newStartMenuLink" "${APP_ID}"
      ClearErrors
    ${endIf}
  !endif

  ; 修正卸载信息里的程序图标
  WriteRegStr SHELL_CONTEXT "${UNINSTALL_REGISTRY_KEY}" "DisplayIcon" "$appExe,0"

  ; “完成”页立即启动也自动导航到子目录主程序
  StrCpy $launchLink "$appExe"
  !ifndef DO_NOT_CREATE_START_MENU_SHORTCUT
    ${if} ${FileExists} "$newStartMenuLink"
      StrCpy $launchLink "$newStartMenuLink"
    ${endIf}
  !endif
!macroend
