# 亦山海漫剧 Windows 客户端

基于开源项目 Toonflow（MIT 协议，见 LICENSE）二次开发的桌面客户端。

- 打开默认进入自有云端服务 https://mj.miaotao.fun/ 的成员登录页，账号与项目数据都在服务器。
- 本地后端完整保留：系统托盘菜单可切换「云端模式 / 本机独立运行」，选择会被记住。
- 应用内自动更新已关闭，避免被官方更新源覆盖；新版从本仓库 Releases 下载安装包手动升级。

## 构建（GitHub Actions）

1. 把本仓库推到自己的 GitHub 仓库（私有或公开均可；私有仓库 Actions 有免费额度）。
2. 打开仓库 Actions 页，选择「构建亦山海漫剧 Windows 客户端」-> Run workflow，填版本号（如 2.0.1）运行。
3. 构建完成后在该次运行页底部下载 artifact，里面是 `yishanhai-<版本>-Setup.exe` 安装包。
4. 也可以打标签发布：`git tag v2.0.1 && git push origin v2.0.1`，会自动构建并发布到 Releases。

不需要配置任何 Secret。安装包未做代码签名，首次运行 Windows SmartScreen 会提示
“Windows 已保护你的电脑”，点“更多信息”->“仍要运行”即可，属正常现象。
