# 移植来源与兼容约定

- V1 来源：本机 `../listlib-safter`，2026-11-27 的工作区。底层 `listlib.h` 原样复制，版本 1.2.0。
- V1 生成器快照：`tests/fixtures/v1-main.ts`。移植保留 42 个函数的 opcode、参数键、参数类型、默认值和积木类型。
- V2 官方模板：https://gitee.com/mind-plus/mindplus-ext2-builder ，提交 `8090bc1fcf0e9abc75282c81d8575ebeea4f101b`。
- 模板保留：`utils/`、多语言构建脚本、Webpack/Babel 配置及依赖锁文件；额外加入测试与构建哈希记录。模板 MIT 许可见 `LICENSE.builder`。
- 应用代码的许可随 V1 工作区复制，见 `LICENSE.TXT`。
- V2 扩展标识：`ext-cathyzjh-listlibSafter`。V2 要求 ID 为字母数字，故去掉 V1 ID 中的下划线。
- V1 兼容标识：`cathyzjh-listlib_safter-thirdex`，对应安全版，不对应上游 donny/doubao 原版。
- 主板映射：V1 `esp32s3bit` → V2 `dev-DFRobot-unihikerK10`；V1 `esp32` → V2 通用主板 `dev-DFRobot-Esp32`。主板最低版本来自官方 runtime 0.0.2 文档。其余板型未声明支持。
- C++ 库不使用 V2 特有板级 API；保留 V1 的容量、错误、内存管理、单任务限制。基于宿主机的验证不能证明主板已成功编译上传。

参考：
- https://mindplus.dfrobot.com.cn/mp2/Extensions/ExtDevelopmentDocs/upload-mode-extension-development-guide/
- https://mindplus.dfrobot.com.cn/mp2/Extensions/ExtDevelopmentDocs/extension-development-overview/

真实 V1 项目迁移仍需使用包含所有积木的旧 `.mp` 文件验证；只有兼容标识和自动化契约测试不等于项目已迁移成功。
